import {
  Component,
  input,
  output,
  forwardRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { NgM3CalendarPickerComponent } from '../calendar-picker/ng-m3-calendar-picker.component';
import { DateRange, DateSelection } from '../../models/date-selection.model';
import { NgM3DatepickerTheme, themeToCssVars } from '../../models/theme.model';
import { formatDate } from '../../utils/date-format.util';

@Component({
  selector: 'ng-m3-date-picker',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './ng-m3-date-picker.component.html',
  styleUrl: './ng-m3-date-picker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgM3DatePickerComponent),
      multi: true,
    },
  ],
})
export class NgM3DatePickerComponent implements ControlValueAccessor {
  placeholder = input<string>('Select date');
  placeholderSecond = input<string>('');
  heading = input<string>('');
  label = input<string>('');
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  height = input<number>(48);
  width = input<number | undefined>(undefined);
  fullWidth = input<boolean>(false);
  mode = input<'single' | 'range'>('single');
  iconPosition = input<'left' | 'right'>('left');
  align = input<'start' | 'end' | 'center'>('end');
  showClear = input<boolean>(true);
  dateFormat = input<string>('dd/MM/yyyy');
  supportingText = input<string>('');
  minDate = input<Date | null>(null);
  maxDate = input<Date | null>(null);
  isDateDisabled = input<((date: Date) => boolean) | undefined>(undefined);
  startDate = input<Date | null>(null);
  endDate = input<Date | null>(null);
  fontSize = input<number>(14);
  fontWeight = input<number>(400);
  theme = input<NgM3DatepickerTheme | undefined>(undefined);

  blur = output<Event>();
  focus = output<Event>();
  datePickerChange = output<DateRange>();

  @ViewChild('pickerButton', { read: ElementRef }) pickerButton!: ElementRef;
  @ViewChild('wrapper', { read: ElementRef }) wrapper!: ElementRef;

  value: DateRange = { startDate: null, endDate: null };
  disabled = false;

  themeStyles = computed(() => themeToCssVars(this.theme()));

  private onChange = (value: DateRange) => {};
  private onTouched = () => {};

  constructor(
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog,
    private overlay: Overlay
  ) {}

  get displayValue(): string {
    if (this.mode() === 'single') {
      if (this.startDate()) {
        return this.formatDate(this.startDate()!);
      }
      return '';
    } else {
      if (this.startDate() && this.endDate()) {
        const start = this.formatDate(this.startDate()!);
        const end = this.formatDate(this.endDate()!);
        return `${start} - ${end}`;
      }
      return '';
    }
  }

  get inputClasses(): string {
    let classes = '';
    if (this.mode() === 'single') {
      if (this.startDate()) classes += ' has-value';
    } else {
      if (this.startDate() && this.endDate()) classes += ' has-value';
    }
    if (this.disabled) classes += ' disabled';
    if (this.readonly()) classes += ' readonly';
    return classes.trim();
  }

  get labelClasses(): string {
    let classes = '';
    if (this.mode() === 'single') {
      if (this.startDate()) classes += ' has-value';
    } else {
      if (this.startDate() && this.endDate()) classes += ' has-value';
    }
    if (this.required()) classes += ' required';
    if (this.disabled) classes += ' disabled';
    return classes.trim();
  }

  get headingClasses(): string {
    let classes = '';
    if (this.mode() === 'single') {
      if (this.startDate()) classes += ' has-value';
    } else {
      if (this.startDate() && this.endDate()) classes += ' has-value';
    }
    if (this.disabled) classes += ' disabled';
    return classes.trim();
  }

  get wrapperStyles(): Record<string, string> {
    const styles: Record<string, string> = { ...this.themeStyles() };

    if (this.fullWidth()) {
      styles['width'] = '100%';
    } else if (this.width() !== undefined) {
      styles['width'] = `${this.width()}px`;
    }

    return styles;
  }

  get buttonStyles(): Record<string, string> {
    return {
      height: `${this.height()}px`,
      'font-size': `${this.fontSize()}px`,
      'font-weight': `${this.fontWeight()}`,
    };
  }

  openPicker(): void {
    if (this.disabled || this.readonly()) {
      return;
    }

    const buttonRect = this.pickerButton.nativeElement.getBoundingClientRect();
    const wrapperRect = this.wrapper.nativeElement.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const calendarHeight = 510;
    const spaceBelow = viewportHeight - wrapperRect.bottom;
    const spaceAbove = wrapperRect.top;

    const showAbove = spaceBelow < calendarHeight && spaceAbove > spaceBelow;
    const margin = 8;

    let topPosition: number;
    if (showAbove) {
      topPosition = wrapperRect.top - calendarHeight - margin;
    } else {
      topPosition = wrapperRect.bottom + margin;
    }

    const minTop = margin;
    const maxTop = viewportHeight - calendarHeight - margin;
    topPosition = Math.max(minTop, Math.min(topPosition, maxTop));

    const calendarWidth = 360;
    let leftPosition: number;
    switch (this.align()) {
      case 'start':
        leftPosition = buttonRect.left;
        break;
      case 'center':
        leftPosition =
          buttonRect.left + buttonRect.width / 2 - calendarWidth / 2;
        break;
      case 'end':
      default:
        leftPosition = buttonRect.right - calendarWidth;
        break;
    }
    if (leftPosition < 16) {
      leftPosition = 16;
    }
    if (leftPosition + calendarWidth > window.innerWidth - 16) {
      leftPosition = window.innerWidth - calendarWidth - 16;
    }

    const dialogRef = this.dialog.open(NgM3CalendarPickerComponent, {
      width: '360px',
      panelClass: 'calendar-picker-dialog',
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.noop(),
      position: {
        top: `${topPosition}px`,
        left: `${leftPosition}px`,
      },
      data: {
        initialSelection: {
          startDate: this.startDate(),
          endDate: this.endDate(),
        },
        mode: this.mode(),
        theme: this.theme(),
        showClear: this.showClear(),
        minDate: this.minDate(),
        maxDate: this.maxDate(),
        isDateDisabled: this.isDateDisabled(),
      },
    });

    dialogRef.componentInstance.confirm.subscribe(
      (selection: DateSelection) => {
        this.onPickerConfirm(selection);
        dialogRef.close();
      }
    );

    dialogRef.componentInstance.close.subscribe(() => {
      dialogRef.close();
    });
  }

  onPickerConfirm(selection: DateSelection): void {
    if (this.mode() === 'single') {
      this.value = {
        startDate: selection.startDate,
        endDate: null,
      };
    } else {
      this.value = {
        startDate: selection.startDate,
        endDate: selection.endDate,
      };
    }
    this.emitChange();
  }

  private emitChange(): void {
    this.onChange(this.value);
    this.datePickerChange.emit(this.value);
    this.cdr.markForCheck();
  }

  private formatDate(date: Date): string {
    return formatDate(date, this.dateFormat());
  }

  writeValue(value: DateRange): void {
    this.value = value || { startDate: null, endDate: null };
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: DateRange) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }
}
