import { Component } from '@angular/core';
import { register } from 'swiper/element/bundle';
import { TranslateService } from '@ngx-translate/core';
import { url } from 'inspector';

register();

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  public appPages = [
    { title: 'TABLE_LIST.TITLE', url: '/table-list', icon: 'list-circle' }
  ];
  constructor(private translate: TranslateService) {
    this.translate.setDefaultLang('ru');
    this.translate.addLangs(['en', 'ru']);
    this.translate.use('ru');
  }

  changeLanguage(lang: string) {
    this.translate.use(lang);
  }
}