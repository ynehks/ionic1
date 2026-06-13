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

  // Form bindings (For adding item)
  name: string = "";
  category: string = "";
  price: number | null = null;

  // New features: Search and Quick Memo
  searchQuery: string = "";
  memoText: string = "";

  // Categories list
  categories: string[] = ['Electronics', 'Food', 'Services', 'Utilities', 'Other'];

  private readonly STORAGE_KEY = 'ionic_table_list_items';
  private readonly MEMO_STORAGE_KEY = 'ionic_table_list_memo';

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
    this.loadMemo();
  }

  loadItems() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      this.items = JSON.parse(saved);
    } else {
      this.loadDefaultItems();
    }
  }

  loadDefaultItems() {
    this.items = [
      { id: '1', name: 'iPhone 15 Pro', category: 'Electronics', price: 999 },
      { id: '2', name: 'Groceries / Продукты', category: 'Food', price: 45 },
      { id: '3', name: 'Internet Subscription / Интернет', category: 'Utilities', price: 30 }
    ];
    this.saveItems();
  }

  saveItems() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items));
    this.cdRef.detectChanges();
  }

  // Load and save Quick Memo
  loadMemo() {
    const savedMemo = localStorage.getItem(this.MEMO_STORAGE_KEY);
    if (savedMemo) {
      this.memoText = savedMemo;
    }
  }

  saveMemo() {
    localStorage.setItem(this.MEMO_STORAGE_KEY, this.memoText);
  }

  clearMemo() {
    this.memoText = "";
    localStorage.removeItem(this.MEMO_STORAGE_KEY);
    this.translate.get('TABLE_LIST.MEMO_CLEARED').subscribe(async (msg: string) => {
      this.showToast(msg || 'Текст заметки удален!', 'medium');
    });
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

  // Search filter implementation
  getFilteredItems(): TableItem[] {
    if (!this.searchQuery || this.searchQuery.trim() === "") {
      return this.items;
    }
    const query = this.searchQuery.toLowerCase().trim();
    return this.items.filter(item => 
      item.name.toLowerCase().includes(query) || 
      item.category.toLowerCase().includes(query)
    );
  }

  // Clear search field
  clearSearch() {
    this.searchQuery = "";
  }

  // Generate mock data helper
  generateSampleData() {
    const samples: TableItem[] = [
      { id: 's1', name: 'MacBook Air M3', category: 'Electronics', price: 1299 },
      { id: 's2', name: 'Pizza Party / Пицца', category: 'Food', price: 25 },
      { id: 's3', name: 'Car Wash / Мойка', category: 'Services', price: 15 },
      { id: 's4', name: 'Electricity / Свет', category: 'Utilities', price: 70 },
      { id: 's5', name: 'Movie Ticket / Кино', category: 'Other', price: 10 }
    ];
    this.items = [...this.items, ...samples];
    this.saveItems();
    this.translate.get('TABLE_LIST.SAMPLES_GENERATED').subscribe(async (msg: string) => {
      this.showToast(msg || 'Демо-данные добавлены!', 'success');
    });
  }

  // Clear all items helper
  clearAllItems() {
    this.items = [];
    this.saveItems();
  }

  getTotalPrice(): number {
    return this.getFilteredItems().reduce((sum, item) => sum + item.price, 0);
  }

  async showToast(message: string, color: 'success' | 'warning' | 'danger' | 'medium') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
