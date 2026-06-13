import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastController } from '@ionic/angular';

interface TableItem {
  id: string;
  name: string;
  category: string;
  price: number;
}

@Component({
  selector: 'app-table-list',
  templateUrl: './table-list.component.html',
  styleUrls: ['./table-list.component.scss'],
})
export class TableListComponent implements OnInit {
  pageTitle = "Таблица-список";
  
  // List data
  items: TableItem[] = [];

  // Form bindings
  name: string = "";
  category: string = "";
  price: number | null = null;

  // Categories list
  categories: string[] = ['Electronics', 'Food', 'Services', 'Utilities', 'Other'];

  private readonly STORAGE_KEY = 'ionic_table_list_items';

  constructor(
    private translate: TranslateService,
    private cdRef: ChangeDetectorRef,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.translate.get('TABLE_LIST.TITLE').subscribe((translated: string) => {
      this.pageTitle = translated;
    });
    this.loadItems();
  }

  loadItems() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      this.items = JSON.parse(saved);
    } else {
      // Default sample items
      this.items = [
        { id: '1', name: 'iPhone 15 Pro', category: 'Electronics', price: 999 },
        { id: '2', name: 'Groceries / Продукты', category: 'Food', price: 45 },
        { id: '3', name: 'Internet Subscription / Интернет', category: 'Utilities', price: 30 }
      ];
      this.saveItems();
    }
  }

  saveItems() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items));
    this.cdRef.detectChanges();
  }

  async addItem() {
    if (!this.name || this.name.trim() === "" || !this.category || this.price === null || this.price === undefined || this.price < 0) {
      const warningMsg = await this.translate.get('TABLE_LIST.EMPTY_WARNING').toPromise();
      this.showToast(warningMsg || 'Пожалуйста, заполните все поля формы корректно!', 'warning');
      return;
    }

    const newItem: TableItem = {
      id: Date.now().toString(),
      name: this.name.trim(),
      category: this.category,
      price: Number(this.price)
    };

    this.items = [...this.items, newItem];
    this.saveItems();
    this.clearForm();

    const successMsg = await this.translate.get('TABLE_LIST.ADDED_SUCCESS').toPromise();
    this.showToast(successMsg || 'Запись успешно добавлена!', 'success');
  }

  deleteItem(id: string) {
    this.items = this.items.filter(item => item.id !== id);
    this.saveItems();
  }

  clearForm() {
    this.name = "";
    this.category = "";
    this.price = null;
  }

  getTotalPrice(): number {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }

  async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
