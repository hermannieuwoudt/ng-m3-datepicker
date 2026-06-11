import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgM3DatePickerComponent,
  DateRange,
  NgM3DatepickerTheme,
} from 'ng-m3-datepicker';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgM3DatePickerComponent, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Behavior controls
  mode = signal<'single' | 'range'>('single');
  placeholder = signal('Select date');
  placeholderSecond = signal('');
  heading = signal('Birth date');
  readonly = signal(false);
  required = signal(false);
  height = signal(48);
  width = signal<number | null>(null);
  fullWidth = signal(false);
  iconPosition = signal<'left' | 'right'>('left');
  align = signal<'start' | 'end' | 'center'>('end');
  showClear = signal(true);
  dateFormat = signal('dd/MM/yyyy');
  supportingText = signal('');
  minDateStr = signal('');
  maxDateStr = signal('');
  disablePreset = signal<'none' | 'weekends' | 'past' | 'future'>('none');

  minDate = computed(() => (this.minDateStr() ? new Date(this.minDateStr()) : null));
  maxDate = computed(() => (this.maxDateStr() ? new Date(this.maxDateStr()) : null));

  isDateDisabled = computed(() => {
    const preset = this.disablePreset();
    if (preset === 'none') return undefined;
    return (d: Date): boolean => {
      if (preset === 'weekends') {
        const day = d.getDay();
        return day === 0 || day === 6;
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const test = new Date(d);
      test.setHours(0, 0, 0, 0);
      if (preset === 'past') return test < today;
      if (preset === 'future') return test > today;
      return false;
    };
  });
  fontSize = signal(14);
  fontWeight = signal(400);

  // Theme — flat signals grouped logically, assembled into the nested theme object below
  // Font
  fontFamily = signal('system-ui, -apple-system, sans-serif');

  // Picker
  pickerBg = signal('#ffffff');
  pickerBgActive = signal('#ffffff');
  pickerColor = signal('#9ca3af');
  pickerColorActive = signal('#111827');
  pickerColorSecondary = signal('#6b7280');
  pickerBorderColor = signal('#d1d5db');
  pickerBorderColorActive = signal('#111827');
  pickerBorderWidth = signal(1);
  pickerBorderRadius = signal(8);
  pickerIconColor = signal('#6b7280');
  pickerIconColorActive = signal('#111827');
  pickerIconSize = signal(20);
  pickerSupportingTextColor = signal('#6b7280');

  // Heading
  headingColor = signal('#6b7280');
  headingColorFilled = signal('#111827');
  headingFontSize = signal(12);
  headingFontWeight = signal(500);

  // Calendar
  calendarBg = signal('#ffffff');
  calendarBorderColor = signal('#e5e7eb');
  calendarBorderWidth = signal(0);
  calendarBorderRadius = signal(12);
  headerTitleColor = signal('#111827');
  navIconColor = signal('#374151');
  navIconHoverColor = signal('#111827');
  monthYearColor = signal('#111827');
  weekdayColor = signal('#6b7280');
  dayColor = signal('#374151');
  dayHoverBg = signal('#f3f4f6');
  otherMonthDayColor = signal('#d1d5db');
  todayBorderColor = signal('#000000');
  selectedBg = signal('#000000');
  selectedColor = signal('#ffffff');
  rangeFillColor = signal('rgba(0, 0, 0, 0.06)');

  // Dropdown
  dropdownBg = signal('#ffffff');
  dropdownOptionColor = signal('#374151');
  dropdownOptionHoverBg = signal('#f3f4f6');
  dropdownSelectedBg = signal('#f3f4f6');
  dropdownToggleActiveBg = signal('#000000');
  dropdownToggleActiveColor = signal('#ffffff');
  dropdownCheckColor = signal('#000000');

  // Actions
  actionsColor = signal('#000000');
  actionsFontSize = signal(14);
  actionsFontWeight = signal(600);

  theme = computed<NgM3DatepickerTheme>(() => ({
    font: {
      family: this.fontFamily(),
    },
    picker: {
      background: this.pickerBg(),
      backgroundActive: this.pickerBgActive(),
      textColor: this.pickerColor(),
      textColorActive: this.pickerColorActive(),
      secondaryTextColor: this.pickerColorSecondary(),
      borderColor: this.pickerBorderColor(),
      borderColorActive: this.pickerBorderColorActive(),
      borderWidth: this.pickerBorderWidth(),
      borderRadius: this.pickerBorderRadius(),
      iconColor: this.pickerIconColor(),
      iconColorActive: this.pickerIconColorActive(),
      iconSize: this.pickerIconSize(),
      supportingTextColor: this.pickerSupportingTextColor(),
    },
    heading: {
      color: this.headingColor(),
      colorFilled: this.headingColorFilled(),
      fontSize: this.headingFontSize(),
      fontWeight: this.headingFontWeight(),
    },
    calendar: {
      background: this.calendarBg(),
      borderColor: this.calendarBorderColor(),
      borderWidth: this.calendarBorderWidth(),
      borderRadius: this.calendarBorderRadius(),
      headerTitleColor: this.headerTitleColor(),
      navIconColor: this.navIconColor(),
      navIconHoverColor: this.navIconHoverColor(),
      monthYearColor: this.monthYearColor(),
      weekdayColor: this.weekdayColor(),
      dayColor: this.dayColor(),
      dayHoverBackground: this.dayHoverBg(),
      otherMonthDayColor: this.otherMonthDayColor(),
      todayBorderColor: this.todayBorderColor(),
      selectedBackground: this.selectedBg(),
      selectedTextColor: this.selectedColor(),
      rangeFillColor: this.rangeFillColor(),
    },
    dropdown: {
      background: this.dropdownBg(),
      optionColor: this.dropdownOptionColor(),
      optionHoverBackground: this.dropdownOptionHoverBg(),
      selectedBackground: this.dropdownSelectedBg(),
      toggleActiveBackground: this.dropdownToggleActiveBg(),
      toggleActiveColor: this.dropdownToggleActiveColor(),
      checkIconColor: this.dropdownCheckColor(),
    },
    actions: {
      color: this.actionsColor(),
      fontSize: this.actionsFontSize(),
      fontWeight: this.actionsFontWeight(),
    },
  }));

  // Current value
  startDate = signal<Date | null>(null);
  endDate = signal<Date | null>(null);

  onChange(value: DateRange) {
    this.startDate.set(value.startDate);
    this.endDate.set(value.endDate);
  }

  reset() {
    this.startDate.set(null);
    this.endDate.set(null);
  }
}
