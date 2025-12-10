import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Lenguaje } from './lenguaje';

describe('Lenguaje', () => {
  let component: Lenguaje;
  let fixture: ComponentFixture<Lenguaje>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Lenguaje]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Lenguaje);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
