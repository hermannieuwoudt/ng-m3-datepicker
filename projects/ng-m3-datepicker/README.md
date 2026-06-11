# ng-m3-datepicker

A Material Design 3 date picker for Angular standalone components. Supports both single-date and date-range selection, ships with full keyboard navigation, and is fully themeable through a single `theme` input — no global CSS overrides required.

## Installation

```bash
npm install ng-m3-datepicker
```

Required peer dependencies (Angular Material is used for icons and the dialog that hosts the calendar):

```bash
npm install @angular/cdk @angular/material
```

The component renders `<mat-icon>` elements, so make sure the Material Icons font is loaded. Add this to `index.html`:

```html
<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
```

## Required global styles

The calendar opens inside a `MatDialog`, which mounts outside the component's view-encapsulated styles. A small global stylesheet is bundled at `node_modules/ng-m3-datepicker/styles/ng-m3-datepicker.css` to handle the dialog container — register it in your `angular.json`:

```json
"styles": [
  "src/styles.scss",
  "node_modules/ng-m3-datepicker/styles/ng-m3-datepicker.css"
]
```

All other styling is scoped to the component and is driven by the `theme` input.

## Basic usage

Both `NgM3DatePickerComponent` and the underlying `NgM3CalendarPickerComponent` are standalone — import them directly:

```ts
import { Component } from '@angular/core';
import { NgM3DatePickerComponent, DateRange } from 'ng-m3-datepicker';

@Component({
  standalone: true,
  imports: [NgM3DatePickerComponent],
  template: `
    <ng-m3-date-picker
      heading="Birth date"
      placeholder="Select a date"
      [startDate]="start"
      (datePickerChange)="onChange($event)"
    />
  `,
})
export class DemoComponent {
  start: Date | null = null;

  onChange(value: DateRange) {
    this.start = value.startDate;
  }
}
```

## Controlled by design

`<ng-m3-date-picker>` is a controlled component — it does not keep its own internal value. The button text reads from `[startDate]` (and `[endDate]` in range mode), and the user's selection is reported through `(datePickerChange)`. **You must bind both** for the picker to reflect what was chosen:

```html
<!-- ✅ Works: the binding flows back -->
<ng-m3-date-picker
  [startDate]="date()"
  (datePickerChange)="date.set($event.startDate)"
/>

<!-- ❌ Broken: change fires but button stays empty -->
<ng-m3-date-picker
  (datePickerChange)="handleChange($event)"
/>
```

If you're using reactive forms, `[formControl]` wires both directions automatically — see [Reactive forms](#reactive-forms) below.

## Range mode

Set `mode="range"` and bind both `startDate` and `endDate`:

```html
<ng-m3-date-picker
  mode="range"
  heading="Date range"
  [startDate]="start"
  [endDate]="end"
  (datePickerChange)="onRange($event)"
/>
```

## Reactive forms

The component implements `ControlValueAccessor`, so it works with `[formControl]`, `formControlName`, and `[(ngModel)]`. The value shape is always `DateRange` — `{ startDate, endDate }` — regardless of mode (in single mode, `endDate` is `null`).

```ts
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NgM3DatePickerComponent, DateRange } from 'ng-m3-datepicker';

@Component({
  standalone: true,
  imports: [NgM3DatePickerComponent, ReactiveFormsModule],
  template: `
    <ng-m3-date-picker heading="Trip dates" mode="range" [formControl]="range" />
  `,
})
export class FormDemo {
  range = new FormControl<DateRange>({ startDate: null, endDate: null });
}
```

## Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Select date'` | Shown when no date is selected. |
| `placeholderSecond` | `string` | `''` | Secondary placeholder (range mode end). |
| `heading` | `string` | `''` | Floating label above the picker. |
| `readonly` | `boolean` | `false` | Disables opening the calendar. |
| `required` | `boolean` | `false` | Adds required styling to the label. |
| `height` | `number` | `48` | Picker button height in px. |
| `width` | `number \| undefined` | `undefined` | Fixed width in px. |
| `fullWidth` | `boolean` | `false` | Stretch picker to fill parent. |
| `mode` | `'single' \| 'range'` | `'single'` | Single-date or date-range selection. |
| `iconPosition` | `'left' \| 'right'` | `'left'` | Calendar icon side. |
| `startDate` | `Date \| null` | `null` | Current start date. |
| `endDate` | `Date \| null` | `null` | Current end date (range mode). |
| `fontSize` | `number` | `14` | Button text size in px. |
| `fontWeight` | `number` | `400` | Button text weight. |
| `align` | `'start' \| 'end' \| 'center'` | `'end'` | Calendar alignment relative to the picker. |
| `showClear` | `boolean` | `true` | Show the Clear action inside the calendar. |
| `dateFormat` | `string` | `'dd/MM/yyyy'` | Token string used to format the displayed date. |
| `supportingText` | `string` | `''` | Helper text shown beneath the picker. |
| `theme` | `NgM3DatepickerTheme \| undefined` | `undefined` | Scoped theme overrides. |
| `minDate` | `Date \| null` | `null` | Earliest selectable date. |
| `maxDate` | `Date \| null` | `null` | Latest selectable date. |
| `isDateDisabled` | `(date: Date) => boolean` | `undefined` | Predicate to disable arbitrary dates. |

## Outputs

| Output | Payload | Fired when |
| --- | --- | --- |
| `datePickerChange` | `DateRange` | The user confirms a date in the calendar. |
| `blur` | `Event` | Picker loses focus. |
| `focus` | `Event` | Picker gains focus. |

## Date format tokens

The `dateFormat` input accepts a token string. Anything that isn't a token passes through verbatim, so use it for separators.

| Token | Meaning | Example (2026-03-15) |
| --- | --- | --- |
| `d` | Day of month, no leading zero | `15` |
| `dd` | Day of month, leading zero | `15` |
| `M` | Month number, no leading zero | `3` |
| `MM` | Month number, leading zero | `03` |
| `MMM` | Short month name | `Mar` |
| `MMMM` | Long month name | `March` |
| `yy` | Two-digit year | `26` |
| `yyyy` | Four-digit year | `2026` |
| `EEE` | Short weekday | `Sun` |
| `EEEE` | Long weekday | `Sunday` |

Examples: `'dd/MM/yyyy'` produces `15/03/2026`, and `'EEEE, MMMM d'` produces `Sunday, March 15`.

The `formatDate` function is also exported if you want to format dates outside the picker:

```ts
import { formatDate } from 'ng-m3-datepicker';

formatDate(new Date(2026, 2, 15), 'EEEE, MMMM d'); // 'Sunday, March 15'
```

## Theming

Pass an `NgM3DatepickerTheme` object to the `theme` input. Every property is optional — only the ones you set are applied, and they're scoped to the component instance via CSS custom properties. Defaults are neutral: white backgrounds, black accents, and `system-ui` typography.

```ts
export interface NgM3DatepickerTheme {
  font?: {
    family?: string;
  };
  picker?: {
    background?: string;
    backgroundActive?: string;
    backgroundDisabled?: string;
    textColor?: string;
    textColorActive?: string;
    textColorDisabled?: string;
    secondaryTextColor?: string;
    borderColor?: string;
    borderColorActive?: string;
    borderColorDisabled?: string;
    borderWidth?: number;
    borderRadius?: number;
    iconColor?: string;
    iconColorActive?: string;
    iconColorDisabled?: string;
    iconSize?: number;
    supportingTextColor?: string;
  };
  heading?: {
    color?: string;
    colorFilled?: string;
    colorDisabled?: string;
    fontSize?: number;
    fontWeight?: number;
    background?: string;
  };
  calendar?: {
    background?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    shadow?: string;
    headerTitleColor?: string;
    navIconColor?: string;
    navIconHoverColor?: string;
    monthYearColor?: string;
    weekdayColor?: string;
    dayColor?: string;
    dayHoverBackground?: string;
    otherMonthDayColor?: string;
    todayBorderColor?: string;
    selectedBackground?: string;
    selectedTextColor?: string;
    rangeFillColor?: string;
  };
  dropdown?: {
    background?: string;
    optionColor?: string;
    optionHoverBackground?: string;
    selectedBackground?: string;
    toggleActiveBackground?: string;
    toggleActiveColor?: string;
    checkIconColor?: string;
  };
  actions?: {
    color?: string;
    fontSize?: number;
    fontWeight?: number;
  };
}
```

Override only what you need — for example, an indigo accent:

```ts
import { NgM3DatepickerTheme } from 'ng-m3-datepicker';

theme: NgM3DatepickerTheme = {
  picker: {
    borderColorActive: '#4f46e5',
    iconColorActive: '#4f46e5',
  },
  calendar: {
    selectedBackground: '#4f46e5',
    selectedTextColor: '#ffffff',
    rangeFillColor: '#e0e7ff',
    todayBorderColor: '#4f46e5',
  },
};
```

```html
<ng-m3-date-picker heading="Pick a date" [theme]="theme" />
```

## Accessibility

The picker supports full keyboard navigation inside the open calendar: arrow keys move between days, `Home` and `End` jump to the start and end of the current week, and `PageUp` / `PageDown` move between months. Triggers, day cells, and dropdowns are ARIA-labelled, and the focus ring is preserved end-to-end so the component is usable with both keyboards and screen readers.

## License

MIT — Herman Nieuwoudt
