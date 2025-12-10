import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

export interface Lenguaje {
  id: number;
  nombre: string;
  color_hex?: string;
  icono?: string;
}

@Component({
  selector: 'app-lenguaje',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lenguaje.html',
  styleUrls: ['./lenguaje.css']
})
export class LenguajeComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID); // Inyectamos el ID de la plataforma
  
  // URL de tu API Laravel
  private apiUrl = 'http://127.0.0.1:8000/api/lenguajes'; 

  lenguajes: Lenguaje[] = [];
  isLoading = false;
  
  // Modal
  showModal = false;
  isEditing = false;
  modalTitle = '';
  
  lenguajeForm: FormGroup;

  constructor() {
    this.lenguajeForm = this.fb.group({
      id: [null],
      nombre: ['', [Validators.required]],
      color_hex: ['#000000'] 
    });
  }

  ngOnInit(): void {
    // Solo intentamos cargar datos si estamos en el navegador
    if (isPlatformBrowser(this.platformId)) {
      this.fetchLenguajes();
    }
  }

  getHeaders() {
    let token = '';
    // Verificación de seguridad para SSR
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
    };
  }

  fetchLenguajes() {
    this.isLoading = true;
    this.http.get<Lenguaje[]>(this.apiUrl, this.getHeaders()).subscribe({
      next: (data) => {
        this.lenguajes = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar lenguajes:', err);
        this.isLoading = false;
      }
    });
  }

  saveLenguaje() {
    if (this.lenguajeForm.invalid) {
      this.lenguajeForm.markAllAsTouched();
      return;
    }

    const lenguajeData = this.lenguajeForm.value;
    
    const request = this.isEditing 
      ? this.http.put(`${this.apiUrl}/${lenguajeData.id}`, lenguajeData, this.getHeaders())
      : this.http.post(this.apiUrl, lenguajeData, this.getHeaders());

    request.subscribe({
      next: () => {
        this.closeModal();
        this.fetchLenguajes();
        alert(this.isEditing ? 'Actualizado correctamente' : 'Creado correctamente');
      },
      error: (err) => {
        console.error('Error:', err);
        alert('Ocurrió un error al guardar.');
      }
    });
  }

  deleteLenguaje(id: number) {
    if (!confirm('¿Seguro que deseas eliminar este lenguaje?')) return;

    this.http.delete(`${this.apiUrl}/${id}`, this.getHeaders()).subscribe({
      next: () => {
        this.fetchLenguajes();
      },
      error: (err) => console.error('Error al eliminar:', err)
    });
  }

  // --- Lógica del Modal ---

  // Función unificada que el HTML espera
  openModal(lang?: Lenguaje) {
    this.isModalOpen = true; // Variable interna auxiliar si la usas
    if (lang) {
      this.openEditModal(lang);
    } else {
      this.openAddModal();
    }
  }
  
  // Alias para mantener compatibilidad con tu HTML actual
  isModalOpen = false; // Propiedad que usa el HTML para *ngIf="showModal" (o isModalOpen)
                       // NOTA: En tu código original usabas 'showModal', aquí lo unifico.
  
  openAddModal() {
    this.isEditing = false;
    this.modalTitle = 'Agregar Nuevo Lenguaje';
    this.lenguajeForm.reset({ color_hex: '#000000' }); 
    this.showModal = true;
  }

  openEditModal(lenguaje: Lenguaje) {
    this.isEditing = true;
    this.modalTitle = 'Editar Lenguaje';
    this.lenguajeForm.patchValue(lenguaje);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }
}