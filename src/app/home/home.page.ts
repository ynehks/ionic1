import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ToastController } from '@ionic/angular';

interface TableItem {
  id: string;
  name: string;
  category: string;
  price: number;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  items: TableItem[] = [];

  name: string = "";
  category: string = "";
  price: number | null = null;

  memoText: string = "";
  searchQuery: string = "";

  regEmail: string = "";
  regPassword: string = "";
  regConfirm: string = "";

  categories: string[] = ['Электроника', 'Продукты', 'Услуги', 'Коммунальные', 'Другое'];

  private readonly ITEMS_STORAGE_KEY = 'ionic_home_table_items';
  private readonly MEMO_STORAGE_KEY = 'ionic_home_quick_memo';

  constructor(
    private cdRef: ChangeDetectorRef,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadItems();
    this.loadMemo();
  }

  loadItems() {
    const saved = localStorage.getItem(this.ITEMS_STORAGE_KEY);
    if (saved) {
      this.items = JSON.parse(saved);
    } else {
      this.loadDefaultItems();
    }
  }

  loadDefaultItems() {
    this.items = [
      { id: '1', name: 'Смартфон iPhone 15', category: 'Электроника', price: 999 },
      { id: '2', name: 'Фрукты и овощи', category: 'Продукты', price: 45 },
      { id: '3', name: 'Домашний интернет', category: 'Коммунальные', price: 30 }
    ];
    this.saveItems();
  }

  saveItems() {
    localStorage.setItem(this.ITEMS_STORAGE_KEY, JSON.stringify(this.items));
    this.cdRef.detectChanges();
  }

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
    this.showToast('Текст заметки очищен', 'medium');
  }

  async addItem() {
    if (!this.name || this.name.trim() === "" || !this.category || this.price === null || this.price === undefined || this.price < 0) {
      this.showToast('Пожалуйста, заполните все поля формы корректно!', 'warning');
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
    this.showToast('Запись успешно добавлена!', 'success');
  }

  deleteItem(id: string) {
    this.items = this.items.filter(item => item.id !== id);
    this.saveItems();
    this.showToast('Запись удалена', 'danger');
  }

  clearForm() {
    this.name = "";
    this.category = "";
    this.price = null;
    this.showToast('Форма очищена', 'medium');
  }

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

  clearSearch() {
    this.searchQuery = "";
  }

  generateSampleData() {
    const samples: TableItem[] = [
      { id: 's1', name: 'Ноутбук MacBook Air', category: 'Электроника', price: 1299 },
      { id: 's2', name: 'Пицца на компанию', category: 'Продукты', price: 25 },
      { id: 's3', name: 'Мойка автомобиля', category: 'Услуги', price: 15 },
      { id: 's4', name: 'Оплата электричества', category: 'Коммунальные', price: 70 },
      { id: 's5', name: 'Билеты в кино', category: 'Другое', price: 10 }
    ];
    this.items = [...this.items, ...samples];
    this.saveItems();
    this.showToast('Демо-данные успешно добавлены!', 'success');
  }

  clearTable() {
    this.items = [];
    this.saveItems();
    this.showToast('Все записи удалены из таблицы', 'danger');
  }

  getTotalPrice(): number {
    return this.getFilteredItems().reduce((sum, item) => sum + item.price, 0);
  }

  async submitRegistration() {
    if (!this.regEmail || this.regEmail.trim() === "" || !this.regPassword || !this.regConfirm) {
      this.showToast('Пожалуйста, заполните все поля регистрации!', 'warning');
      return;
    }
    if (this.regPassword !== this.regConfirm) {
      this.showToast('Пароли не совпадают!', 'danger');
      return;
    }
    this.showToast('Регистрация успешна!', 'success');
    this.clearRegistrationFormWithoutToast();
  }

  clearRegistrationForm() {
    this.regEmail = "";
    this.regPassword = "";
    this.regConfirm = "";
    this.showToast('Форма регистрации очищена', 'medium');
  }

  clearRegistrationFormWithoutToast() {
    this.regEmail = "";
    this.regPassword = "";
    this.regConfirm = "";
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
