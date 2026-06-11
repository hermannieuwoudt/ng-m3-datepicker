import {
  Component,
  output,
  input,
  ChangeDetectionStrategy,
  signal,
  computed,
  Inject,
  Optional,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DateSelection } from '../../models/date-selection.model';
import { NgM3DatepickerTheme, themeToCssVars } from '../../models/theme.model';

export interface CalendarPickerData {
  initialSelection?: DateSelection;
  mode?: 'single' | 'range';
  theme?: NgM3DatepickerTheme;
  showClear?: boolean;
  minDate?: Date | null;
  maxDate?: Date | null;
  isDateDisabled?: (date: Date) => boolean;
}

@Component({
  selector: 'ng-m3-calendar-picker',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './ng-m3-calendar-picker.component.html',
  styleUrl: './ng-m3-calendar-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgM3CalendarPickerComponent implements OnInit, AfterViewInit {
  isVisible = input<boolean>(false);
  selection = input<DateSelection>({ startDate: null, endDate: null });

  selectionChange = output<DateSelection>();
  close = output<void>();
  confirm = output<DateSelection>();

  @ViewChild('calendarRoot', { read: ElementRef })
  calendarRoot!: ElementRef<HTMLElement>;

  currentDate = signal(new Date());
  selectionState = signal<DateSelection>({ startDate: null, endDate: null });
  currentStep = signal<'start' | 'end'>('start');
  isDropdownOpen = signal(false);
  dropdownView = signal<'month' | 'year'>('month');
  mode = signal<'single' | 'range'>('single');
  theme = signal<NgM3DatepickerTheme | undefined>(undefined);
  showClear = signal<boolean>(true);
  minDate = signal<Date | null>(null);
  maxDate = signal<Date | null>(null);
  focusedDate = signal<Date | null>(null);

  private dateDisabledPredicate: ((date: Date) => boolean) | undefined;

  modalStyles = computed(() => themeToCssVars(this.theme()));

  currentMonth = computed(() => this.currentDate().getMonth());
  currentYear = computed(() => this.currentDate().getFullYear());

  monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  monthFullNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  dayFullNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  calendarDays = computed(() => {
    const year = this.currentYear();
    const month = this.currentMonth();
    const firstDay = new Date(year, month, 1);
    const startOfWeek = new Date(firstDay);
    startOfWeek.setDate(firstDay.getDate() - firstDay.getDay());

    const days = [];
    const current = new Date(startOfWeek);

    for (let i = 0; i < 42; i++) {
      days.push({
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: this.isSameDay(current, new Date()),
        isSelected: this.isDateSelected(current),
        isInRange: this.isDateInRange(current),
        isStartDate: this.isSameDay(current, this.selectionState().startDate),
        isEndDate: this.isSameDay(current, this.selectionState().endDate),
        isDisabled: this.isDayDisabled(current),
        isFocused: this.isSameDay(current, this.focusedDate()),
      });
      current.setDate(current.getDate() + 1);
    }

    return days;
  });

  calendarWeeks = computed(() => {
    const days = this.calendarDays();
    const weeks: (typeof days)[] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  });

  constructor(
    @Optional() @Inject(MAT_DIALOG_DATA) private data?: CalendarPickerData
  ) {}

  ngOnInit() {
    const initialSelection = this.data?.initialSelection || this.selection();
    this.selectionState.set({ ...initialSelection });
    this.currentStep.set('start');
    if (this.data?.mode) {
      this.mode.set(this.data.mode);
    }
    if (this.data?.theme) {
      this.theme.set(this.data.theme);
    }
    if (this.data?.showClear !== undefined) {
      this.showClear.set(this.data.showClear);
    }
    if (this.data?.minDate) {
      this.minDate.set(this.data.minDate);
    }
    if (this.data?.maxDate) {
      this.maxDate.set(this.data.maxDate);
    }
    this.dateDisabledPredicate = this.data?.isDateDisabled;

    // Initial focused date: selected start, else today, clamped to min/max
    const today = new Date();
    let initial = initialSelection.startDate
      ? new Date(initialSelection.startDate)
      : today;
    initial = this.clampDate(initial);
    this.focusedDate.set(initial);
    this.currentDate.set(new Date(initial));
  }

  ngAfterViewInit() {
    // Move focus to the initially focused day cell after MatDialog's focus trap settles
    setTimeout(() => this.focusCurrentCell(), 0);
  }

  isDayDisabled(date: Date): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    if (min && this.toStartOfDay(date) < this.toStartOfDay(min)) return true;
    if (max && this.toStartOfDay(date) > this.toStartOfDay(max)) return true;
    return this.dateDisabledPredicate
      ? this.dateDisabledPredicate(new Date(date))
      : false;
  }

  private toStartOfDay(d: Date): Date {
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy;
  }

  private clampDate(d: Date): Date {
    const min = this.minDate();
    const max = this.maxDate();
    if (min && d < min) return new Date(min);
    if (max && d > max) return new Date(max);
    return d;
  }

  dayAriaLabel(date: Date): string {
    return `${this.dayFullNames[date.getDay()]}, ${this.monthFullNames[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }

  dataKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private focusCurrentCell() {
    const fd = this.focusedDate();
    if (!fd || !this.calendarRoot) return;
    const key = this.dataKey(fd);
    const el = this.calendarRoot.nativeElement.querySelector(
      `[data-date="${key}"]`
    ) as HTMLButtonElement | null;
    el?.focus();
  }

  onKeyDown(e: KeyboardEvent) {
    if (this.isDropdownOpen()) return;
    const f = this.focusedDate();
    if (!f) return;

    let next = new Date(f);
    let handled = true;

    switch (e.key) {
      case 'ArrowLeft':
        next.setDate(next.getDate() - 1);
        break;
      case 'ArrowRight':
        next.setDate(next.getDate() + 1);
        break;
      case 'ArrowUp':
        next.setDate(next.getDate() - 7);
        break;
      case 'ArrowDown':
        next.setDate(next.getDate() + 7);
        break;
      case 'Home':
        next.setDate(next.getDate() - next.getDay());
        break;
      case 'End':
        next.setDate(next.getDate() + (6 - next.getDay()));
        break;
      case 'PageUp':
        if (e.shiftKey) next.setFullYear(next.getFullYear() - 1);
        else next.setMonth(next.getMonth() - 1);
        break;
      case 'PageDown':
        if (e.shiftKey) next.setFullYear(next.getFullYear() + 1);
        else next.setMonth(next.getMonth() + 1);
        break;
      case 'Enter':
      case ' ':
        if (!this.isDayDisabled(f)) {
          this.onDateClick(f);
        }
        e.preventDefault();
        return;
      default:
        handled = false;
    }

    if (!handled) return;
    e.preventDefault();

    next = this.clampDate(next);
    this.focusedDate.set(next);

    if (
      next.getMonth() !== this.currentDate().getMonth() ||
      next.getFullYear() !== this.currentDate().getFullYear()
    ) {
      this.currentDate.set(new Date(next));
    }

    setTimeout(() => this.focusCurrentCell(), 0);
  }

  private resetSelection() {
    this.selectionState.set({ ...this.selection() });
    this.currentStep.set('start');
  }

  previousMonth() {
    const newDate = new Date(this.currentDate());
    newDate.setMonth(newDate.getMonth() - 1);
    this.currentDate.set(newDate);
  }

  nextMonth() {
    const newDate = new Date(this.currentDate());
    newDate.setMonth(newDate.getMonth() + 1);
    this.currentDate.set(newDate);
  }

  previousYear() {
    const newDate = new Date(this.currentDate());
    newDate.setFullYear(newDate.getFullYear() - 1);
    this.currentDate.set(newDate);
  }

  nextYear() {
    const newDate = new Date(this.currentDate());
    newDate.setFullYear(newDate.getFullYear() + 1);
    this.currentDate.set(newDate);
  }

  setMonth(month: number) {
    const newDate = new Date(this.currentDate());
    newDate.setMonth(month);
    this.currentDate.set(newDate);
  }

  setYear(year: number) {
    const newDate = new Date(this.currentDate());
    newDate.setFullYear(year);
    this.currentDate.set(newDate);
  }

  onMonthChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.setMonth(+target.value);
  }

  onYearChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.setYear(+target.value);
  }

  openDropdown(view: 'month' | 'year') {
    this.dropdownView.set(view);
    this.isDropdownOpen.set(true);
    setTimeout(() => this.scrollToSelected(), 0);
  }

  setDropdownView(view: 'month' | 'year') {
    this.dropdownView.set(view);
    setTimeout(() => this.scrollToSelected(), 0);
  }

  private scrollToSelected() {
    const container = document.querySelector(
      '.l-dropdown-scroll'
    ) as HTMLElement;
    const selectedOption = container?.querySelector(
      '.l-dropdown-option.selected'
    ) as HTMLElement;

    if (container && selectedOption) {
      const scrollTop =
        selectedOption.offsetTop -
        container.clientHeight / 2 +
        selectedOption.clientHeight / 2;
      container.scrollTop = scrollTop;
    }
  }

  selectMonth(month: number) {
    this.setMonth(month);
    this.isDropdownOpen.set(false);
  }

  selectYear(year: number) {
    this.setYear(year);
    this.dropdownView.set('month');
    setTimeout(() => this.scrollToSelected(), 0);
  }

  onDateClick(date: Date) {
    if (this.isDayDisabled(date)) return;

    if (this.mode() === 'single') {
      this.selectionState.set({ startDate: date, endDate: null });
    } else {
      if (this.currentStep() === 'start' || !this.selectionState().startDate) {
        this.selectionState.set({ startDate: date, endDate: null });
        this.currentStep.set('end');
      } else {
        const startDate = this.selectionState().startDate!;
        if (date < startDate) {
          this.selectionState.set({ startDate: date, endDate: null });
          this.currentStep.set('end');
        } else {
          this.selectionState.set({ startDate, endDate: date });
        }
      }
    }
    this.focusedDate.set(new Date(date));
  }

  onCancel() {
    this.isDropdownOpen.set(false);
    this.currentDate.set(new Date());
    this.resetSelection();
    this.close.emit();
  }

  onClear() {
    this.selectionState.set({ startDate: null, endDate: null });
    this.currentStep.set('start');
    this.confirm.emit(this.selectionState());
  }

  closeDropdowns() {
    this.isDropdownOpen.set(false);
  }

  onConfirm() {
    this.confirm.emit(this.selectionState());
  }

  private isSameDay(date1: Date | null, date2: Date | null): boolean {
    if (!date1 || !date2) return false;
    return date1.toDateString() === date2.toDateString();
  }

  private isDateSelected(date: Date): boolean {
    const selection = this.selectionState();
    return (
      this.isSameDay(date, selection.startDate) ||
      this.isSameDay(date, selection.endDate)
    );
  }

  private isDateInRange(date: Date): boolean {
    const selection = this.selectionState();
    if (!selection.startDate || !selection.endDate) return false;
    return date >= selection.startDate && date <= selection.endDate;
  }

  get headerTitle(): string {
    if (this.mode() === 'single') {
      return 'Select date';
    }
    const step = this.currentStep();
    return step === 'start' ? 'Select start date' : 'Select end date';
  }

  get years(): number[] {
    const min = this.minDate();
    const max = this.maxDate();
    const fallbackStart = 2024;
    const fallbackEnd = new Date().getFullYear() + 10;
    const start = min ? min.getFullYear() : fallbackStart;
    const end = max ? max.getFullYear() : fallbackEnd;
    const years = [];
    for (let i = start; i <= end; i++) {
      years.push(i);
    }
    return years;
  }

  get canConfirm(): boolean {
    const selection = this.selectionState();
    if (this.mode() === 'single') {
      return !!selection.startDate;
    }
    return !!(selection.startDate && selection.endDate);
  }
}
