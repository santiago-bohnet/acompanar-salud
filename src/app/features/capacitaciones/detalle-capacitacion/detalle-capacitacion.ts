import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faAward, faBookOpen, faCalendarDays, faCheck, faChevronDown, faChevronUp, faCircleInfo, faClock } from '@fortawesome/free-solid-svg-icons';

import { Curso, cursos, imagenCurso } from '../../../content';

@Component({ selector: 'app-detalle-capacitacion', imports: [RouterLink, FontAwesomeModule], templateUrl: './detalle-capacitacion.html', styleUrl: './detalle-capacitacion.css' })
export class DetalleCapacitacion {
  readonly calendarIcon = faCalendarDays;
  readonly awardIcon = faAward;
  readonly clockIcon = faClock;
  readonly checkIcon = faCheck;
  readonly infoIcon = faCircleInfo;
  readonly bookIcon = faBookOpen;
  readonly downIcon = faChevronDown;
  readonly upIcon = faChevronUp;
  get modules(): string[] { return this.capacitacion?.modulos ?? []; }
  readonly capacitacion: Curso | null;
  openPanel = 'module-1';
  formMessage = '';

  constructor(route: ActivatedRoute) {
    const slug = route.snapshot.paramMap.get('slug');
    this.capacitacion = cursos.find((item) => item.slug === slug) ?? null;
  }

  get carpetaCurso(): string {
    return this.capacitacion?.titulo.toUpperCase() ?? '';
  }

  get heroImage(): string {
    if (!this.capacitacion) return '';
    const url = new URL(imagenCurso(this.capacitacion.imagen), document.baseURI);
    return 'url("' + url.href.replace(/"/g, '%22') + '")';
  }

  get heroPosition(): string {
    return 'center';
  }

  togglePanel(panel: string): void {
    this.openPanel = this.openPanel === panel ? '' : panel;
  }

  handleInscripcionSubmit(event: Event): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      this.formMessage = 'Completá los campos obligatorios para enviar la consulta.';
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const message = ['Hola, quiero consultar por ' + (this.capacitacion?.titulo ?? 'una capacitación'), 'Nombre: ' + data.get('nombre'), 'Email: ' + data.get('email'), 'Teléfono: ' + data.get('telefono'), 'Consulta: ' + data.get('mensaje')].join('\n');
    window.open('https://wa.me/5492996110442?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
    this.formMessage = 'Revisá y enviá tu consulta en WhatsApp. No se envía automáticamente.';
  }
}