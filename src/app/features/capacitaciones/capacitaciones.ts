import { cursos, imagenCurso } from '../../content';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faAward, faCalendarDays, faCheck, faClock } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-capacitaciones',
  imports: [RouterLink, FontAwesomeModule],
  templateUrl: './capacitaciones.html',
  styleUrl: './capacitaciones.css',
})
export class Capacitaciones {
  readonly calendarIcon = faCalendarDays;
  readonly awardIcon = faAward;
  readonly clockIcon = faClock;
  readonly checkIcon = faCheck;

  readonly capacitaciones = cursos;
  readonly imagenCurso = imagenCurso;
}

