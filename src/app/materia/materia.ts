import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

// Interfaces
interface Lenguaje {
  id: number;
  nombre: string;
  color_hex?: string;
}

export interface Materia {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen?: string;
  lenguaje_id: number;
}

@Component({
  selector: 'app-materia',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './materia.html',
  styleUrls: ['./materia.css']
})
export class MateriaComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  
  // URL BASE (Ajusta la IP si cambia)
  private apiUrl = 'http://127.0.0.1:8000/api'; 

  materias: Materia[] = [];
  lenguajes: Lenguaje[] = []; // Para el dropdown y nombres
  isLoading = false;
  
  // Modal
  showModal = false;
  isEditing = false;
  modalTitle = '';
  
  materiaForm: FormGroup;

  constructor() {
    this.materiaForm = this.fb.group({
      id: [null],
      nombre: ['', [Validators.required]],
      descripcion: [''],
      lenguaje_id: [null, [Validators.required]] // Select obligatorio
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  getHeaders() {
    const token = localStorage.getItem('token');
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
    };
  }

  // Carga de datos conjunta
  async loadData() {
    this.isLoading = true;
    try {
      // 1. Cargar Lenguajes primero para tener los nombres listos
      this.http.get<Lenguaje[]>(`${this.apiUrl}/lenguajes`, this.getHeaders())
        .subscribe({
          next: (data) => {
            this.lenguajes = data;
            // 2. Una vez tenemos lenguajes, cargamos materias
            this.fetchMaterias();
          },
          error: (err) => console.error('Error cargando lenguajes:', err)
        });
    } catch (e) {
      this.isLoading = false;
    }
  }

  fetchMaterias() {
    this.http.get<Materia[]>(`${this.apiUrl}/materias`, this.getHeaders())
      .subscribe({
        next: (data) => {
          this.materias = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error cargando materias:', err);
          this.isLoading = false;
        }
      });
  }

  // Helper para mostrar nombre en la tabla
  getNombreLenguaje(id: number): string {
    const lang = this.lenguajes.find(l => l.id === id);
    return lang ? lang.nombre : 'Desconocido';
  }

  // Helper para mostrar color en la tabla
  getColorLenguaje(id: number): string {
    const lang = this.lenguajes.find(l => l.id === id);
    return lang?.color_hex || '#ccc';
  }

  saveMateria() {
    if (this.materiaForm.invalid) {
      this.materiaForm.markAllAsTouched();
      return;
    }

    const materiaData = this.materiaForm.value;
    // Asegurar que lenguaje_id sea número
    materiaData.lenguaje_id = Number(materiaData.lenguaje_id);

    const request$ = this.isEditing 
      ? this.http.put(`${this.apiUrl}/materias/${materiaData.id}`, materiaData, this.getHeaders())
      : this.http.post(`${this.apiUrl}/materias`, materiaData, this.getHeaders());

    request$.subscribe({
      next: () => {
        this.closeModal();
        this.fetchMaterias();
        alert(this.isEditing ? 'Materia actualizada' : 'Materia creada');
      },
      error: (err) => {
        console.error('Error al guardar:', err);
        alert('Error al guardar. Revisa la consola.');
      }
    });
  }

  deleteMateria(id: number) {
    if (!confirm('¿Seguro que deseas eliminar esta materia?')) return;

    this.http.delete(`${this.apiUrl}/materias/${id}`, this.getHeaders()).subscribe({
      next: () => this.fetchMaterias(),
      error: (err) => alert('Error al eliminar materia.')
    });
  }

  // --- Modal ---
  openAddModal() {
    this.isEditing = false;
    this.modalTitle = 'Nueva Materia';
    this.materiaForm.reset();
    // Pre-seleccionar el primer lenguaje si existe para mejor UX
    if (this.lenguajes.length > 0) {
      this.materiaForm.patchValue({ lenguaje_id: this.lenguajes[0].id });
    }
    this.showModal = true;
  }

  openEditModal(materia: Materia) {
    this.isEditing = true;
    this.modalTitle = 'Editar Materia';
    this.materiaForm.patchValue(materia);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }
}