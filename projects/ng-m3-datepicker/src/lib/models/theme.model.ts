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

export function themeToCssVars(
  theme?: NgM3DatepickerTheme
): Record<string, string> {
  const styles: Record<string, string> = {};
  if (!theme) return styles;

  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== null && value !== '') {
      styles[key] = typeof value === 'number' ? `${value}px` : String(value);
    }
  };
  const setRaw = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== null && value !== '') {
      styles[key] = String(value);
    }
  };

  const f = theme.font;
  if (f) {
    setRaw('--ng-m3-font-family', f.family);
  }

  const p = theme.picker;
  if (p) {
    setRaw('--ng-m3-picker-bg', p.background);
    setRaw('--ng-m3-picker-bg-active', p.backgroundActive);
    setRaw('--ng-m3-picker-bg-disabled', p.backgroundDisabled);
    setRaw('--ng-m3-picker-color', p.textColor);
    setRaw('--ng-m3-picker-color-active', p.textColorActive);
    setRaw('--ng-m3-picker-color-disabled', p.textColorDisabled);
    setRaw('--ng-m3-picker-color-secondary', p.secondaryTextColor);
    setRaw('--ng-m3-picker-border-color', p.borderColor);
    setRaw('--ng-m3-picker-border-color-active', p.borderColorActive);
    setRaw('--ng-m3-picker-border-color-disabled', p.borderColorDisabled);
    set('--ng-m3-picker-border-width', p.borderWidth);
    set('--ng-m3-picker-border-radius', p.borderRadius);
    setRaw('--ng-m3-picker-icon-color', p.iconColor);
    setRaw('--ng-m3-picker-icon-color-active', p.iconColorActive);
    setRaw('--ng-m3-picker-icon-color-disabled', p.iconColorDisabled);
    set('--ng-m3-picker-icon-size', p.iconSize);
    setRaw('--ng-m3-supporting-text-color', p.supportingTextColor);
  }

  const h = theme.heading;
  if (h) {
    setRaw('--ng-m3-heading-color', h.color);
    setRaw('--ng-m3-heading-color-filled', h.colorFilled);
    setRaw('--ng-m3-heading-color-disabled', h.colorDisabled);
    set('--ng-m3-heading-font-size', h.fontSize);
    setRaw('--ng-m3-heading-font-weight', h.fontWeight);
    setRaw('--ng-m3-heading-bg', h.background);
  }

  const c = theme.calendar;
  if (c) {
    setRaw('--ng-m3-calendar-bg', c.background);
    setRaw('--ng-m3-calendar-border-color', c.borderColor);
    set('--ng-m3-calendar-border-width', c.borderWidth);
    set('--ng-m3-calendar-border-radius', c.borderRadius);
    setRaw('--ng-m3-calendar-shadow', c.shadow);
    setRaw('--ng-m3-header-title-color', c.headerTitleColor);
    setRaw('--ng-m3-nav-icon-color', c.navIconColor);
    setRaw('--ng-m3-nav-icon-hover-color', c.navIconHoverColor);
    setRaw('--ng-m3-month-year-color', c.monthYearColor);
    setRaw('--ng-m3-weekday-color', c.weekdayColor);
    setRaw('--ng-m3-day-color', c.dayColor);
    setRaw('--ng-m3-day-hover-bg', c.dayHoverBackground);
    setRaw('--ng-m3-other-month-day-color', c.otherMonthDayColor);
    setRaw('--ng-m3-today-border-color', c.todayBorderColor);
    setRaw('--ng-m3-selected-bg', c.selectedBackground);
    setRaw('--ng-m3-selected-color', c.selectedTextColor);
    setRaw('--ng-m3-range-fill-color', c.rangeFillColor);
  }

  const d = theme.dropdown;
  if (d) {
    setRaw('--ng-m3-dropdown-bg', d.background);
    setRaw('--ng-m3-dropdown-option-color', d.optionColor);
    setRaw('--ng-m3-dropdown-option-hover-bg', d.optionHoverBackground);
    setRaw('--ng-m3-dropdown-selected-bg', d.selectedBackground);
    setRaw('--ng-m3-dropdown-toggle-active-bg', d.toggleActiveBackground);
    setRaw('--ng-m3-dropdown-toggle-active-color', d.toggleActiveColor);
    setRaw('--ng-m3-dropdown-check-color', d.checkIconColor);
  }

  const a = theme.actions;
  if (a) {
    setRaw('--ng-m3-actions-color', a.color);
    set('--ng-m3-actions-font-size', a.fontSize);
    setRaw('--ng-m3-actions-font-weight', a.fontWeight);
  }

  return styles;
}
