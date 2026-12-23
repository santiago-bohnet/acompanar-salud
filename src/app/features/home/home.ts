import { novedades, cursos, servicios } from '../../content';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly cursos = cursos.filter(x => x.destacado);
  readonly servicios = servicios.filter(x => x.destacado);
  readonly novedades = [...novedades].sort((a,b) => Number(b.destacado) - Number(a.destacado)).slice(0, 3);

}
