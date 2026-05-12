const STORAGE_KEY = 'softHabitTrackerData';
const HABITS_KEY = 'softHabitTrackerHabits';
const THEME_KEY = 'softHabitTrackerTheme';

const palette = ['#f5d4df', '#d8e8d8', '#d8d1ec', '#f7e7d0', '#d6e6f5', '#d8d8d8'];
const oldPaletteMap = {
  '#efc2d2': '#f5d4df',
  '#d4e3d5': '#d8e8d8',
  '#cfe0d2': '#d8e8d8',
  '#d6cff8': '#d8d1ec',
  '#d9d1f3': '#d8d1ec',
  '#e2d9f7': '#d8d1ec',
  '#efd5b1': '#f7e7d0',
  '#efd2ad': '#f7e7d0',
  '#f3d7bd': '#f7e7d0',
  '#f6cdbf': '#f7e7d0',
  '#f1d2c7': '#f7e7d0',
  '#facfc4': '#f7e7d0',
  '#f8dfcf': '#f7e7d0',
  '#dbe8f5': '#d6e6f5',
  '#eeeeee': '#d8d8d8',
};
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const moodLabels = {
  1: 'big frown',
  2: 'small frown',
  3: 'neutral face',
  4: 'small smile',
  5: 'big smile',
};
const moodMouths = {
  1: 'M17 32 Q26 20 35 32',
  2: 'M18 31 Q26 25 34 31',
  3: 'M18 29 H34',
  4: 'M18 27 Q26 33 34 27',
  5: 'M17 27 Q26 39 35 27',
};
const monthNames = [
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

const state = {
  viewDate: new Date(),
  selectedDate: new Date(),
  accent: loadTheme(),
  entries: loadEntries(),
  habits: loadHabits(),
  editingHabitId: null,
};

const calendar = document.querySelector('#calendar');
const weekdaysEl = document.querySelector('#weekdays');
const styleToggle = document.querySelector('#styleToggle');
const swatches = document.querySelector('#swatches');
const monthTitle = document.querySelector('#monthTitle');
const previousMonth = document.querySelector('#previousMonth');
const nextMonth = document.querySelector('#nextMonth');
const selectedWeekday = document.querySelector('#selectedWeekday');
const selectedDate = document.querySelector('#selectedDate');
const previousDay = document.querySelector('#previousDay');
const nextDay = document.querySelector('#nextDay');
const entryForm = document.querySelector('#entryForm');
const sleepHours = document.querySelector('#sleepHours');
const habitList = document.querySelector('#habitList');
const newHabitName = document.querySelector('#newHabitName');
const trackedDaysLabel = document.querySelector('#trackedDaysLabel');
const trackedDays = document.querySelector('#trackedDays');
const averageSleepLabel = document.querySelector('#averageSleepLabel');
const averageSleep = document.querySelector('#averageSleep');
const averageMoodLabel = document.querySelector('#averageMoodLabel');
const averageMood = document.querySelector('#averageMood');
const averageEnergyLabel = document.querySelector('#averageEnergyLabel');
const averageEnergy = document.querySelector('#averageEnergy');
const popularHabitLabel = document.querySelector('#popularHabitLabel');
const popularHabit = document.querySelector('#popularHabit');
const currentStreak = document.querySelector('#currentStreak');
const longestStreak = document.querySelector('#longestStreak');
const weeklyRange = document.querySelector('#weeklyRange');
const weeklyCards = document.querySelector('#weeklyCards');

document.querySelector('#clearDay').addEventListener('click', clearSelectedDay);
document.querySelector('#addHabit').addEventListener('click', addHabit);
styleToggle.addEventListener('click', toggleStylePalette);
previousMonth.addEventListener('click', () => changeMonth(-1));
nextMonth.addEventListener('click', () => changeMonth(1));
previousDay.addEventListener('click', () => changeDay(-1));
nextDay.addEventListener('click', () => changeDay(1));
entryForm.addEventListener('submit', saveSelectedDay);

render();

function render() {
  document.documentElement.style.setProperty('--accent', state.accent);
  document.documentElement.style.setProperty('--accent-soft', mixWithWhite(state.accent, 0.78));
  document.documentElement.style.setProperty('--accent-strong', mixWithBlack(state.accent, 0.06));
  renderSwatches();
  renderWeekdays();
  renderMonthControls();
  renderCalendar();
  renderWeeklyInsight();
  renderDayPanel();
  renderAnalytics();
}

function renderSwatches() {
  swatches.innerHTML = '';

  palette.forEach((color) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `swatch${color === state.accent ? ' active' : ''}`;
    button.style.setProperty('--swatch-color', color);
    button.setAttribute('aria-label', `Use ${color} theme`);
    button.addEventListener('click', () => {
      state.accent = color;
      persistTheme();
      render();
    });
    swatches.append(button);
  });
}

function toggleStylePalette() {
  const isOpening = swatches.hidden;
  swatches.hidden = !isOpening;
  styleToggle.setAttribute('aria-expanded', String(isOpening));
}

function renderWeekdays() {
  weekdaysEl.innerHTML = weekdays.map((day) => `<span>${day}</span>`).join('');
}

function renderMonthControls() {
  const canMoveForward = !isCurrentMonth(state.viewDate);
  nextMonth.disabled = !canMoveForward;
  nextMonth.classList.toggle('is-hidden', !canMoveForward);
  nextMonth.setAttribute('aria-hidden', String(!canMoveForward));
}

function renderCalendar() {
  calendar.innerHTML = '';
  const year = state.viewDate.getFullYear();
  const month = state.viewDate.getMonth();
  monthTitle.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  for (let cell = 0; cell < totalCells; cell++) {
    const dayNumber = cell - startOffset + 1;

    if (dayNumber < 1 || dayNumber > daysInMonth) {
      const empty = document.createElement('div');
      empty.className = 'day empty';
      calendar.append(empty);
      continue;
    }

    const date = new Date(year, month, dayNumber);
    const key = dateKey(date);
    const entry = normalizeEntry(state.entries[key] || {});
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `day${key === dateKey(state.selectedDate) ? ' selected' : ''}`;
    button.addEventListener('click', () => {
      state.selectedDate = date;
      render();
    });

    button.innerHTML = `<span class="day-number">${dayNumber}</span>`;

    if (entry.sleep !== '') {
      button.innerHTML += `
        <span class="sleep-moon" style="--moon-color: ${sleepMoonColor(entry.sleep)};" aria-label="sleep tracked"></span>
      `;
    }

    if (entry.mood) {
      button.innerHTML += calendarMoodFace(entry.mood);
    }

    if (entry.completedHabits.length) {
      button.innerHTML += calendarHabitDots(entry);
    }

    calendar.append(button);
  }
}

function changeMonth(direction) {
  if (direction > 0 && isCurrentMonth(state.viewDate)) {
    return;
  }

  const currentDay = state.selectedDate.getDate();
  const nextView = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + direction, 1);
  const daysInNextMonth = new Date(nextView.getFullYear(), nextView.getMonth() + 1, 0).getDate();
  const today = startOfDay(new Date());
  const selectedDay = Math.min(currentDay, daysInNextMonth);
  const nextSelected = new Date(nextView.getFullYear(), nextView.getMonth(), selectedDay);

  state.viewDate = nextView;
  state.selectedDate = nextSelected > today ? today : nextSelected;
  state.viewDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), 1);
  render();
}

function changeDay(direction) {
  const nextDate = new Date(
    state.selectedDate.getFullYear(),
    state.selectedDate.getMonth(),
    state.selectedDate.getDate() + direction,
  );

  if (direction > 0 && nextDate > startOfDay(new Date())) {
    return;
  }

  state.selectedDate = nextDate;
  state.viewDate = new Date(nextDate.getFullYear(), nextDate.getMonth(), 1);
  render();
}

function renderWeeklyInsight() {
  const weekDates = datesForSelectedWeek();
  const first = weekDates[0];
  const last = weekDates[6];
  weeklyRange.textContent = `${formatShortDate(first)} - ${formatShortDate(last)}`;

  const cards = [
    {
      title: 'sleep',
      min: 0,
      max: 12,
      ticks: [
        { value: 12, label: '12h' },
        { value: 6, label: '6h' },
        { value: 0, label: '0h' },
      ],
      labelSpace: 18,
      showLabels: false,
      getValue: (entry) => Number(entry.sleep) || null,
      getTitle: (value) => `${value} hours`,
    },
    {
      title: 'mood',
      min: 1,
      max: 5,
      ticks: [
        { value: 5, label: '5' },
        { value: 3, label: '3' },
        { value: 1, label: '1' },
      ],
      labelSpace: 18,
      showLabels: false,
      getValue: (entry) => Number(entry.mood) || null,
      getTitle: (value) => `mood ${value}`,
    },
    {
      title: 'stress',
      min: 1,
      max: 3,
      ticks: [
        { value: 3, label: 'stressful' },
        { value: 2, label: 'balanced' },
        { value: 1, label: 'restorative' },
      ],
      labelSpace: 18,
      showLabels: false,
      getValue: (entry) => stressValue(entry.stressType),
      getTitle: (value) => stressLabel(value),
    },
    {
      title: 'energy',
      min: 1,
      max: 5,
      ticks: [
        { value: 5, label: '5' },
        { value: 3, label: '3' },
        { value: 1, label: '1' },
      ],
      labelSpace: 18,
      showLabels: false,
      getValue: (entry) => Number(entry.energy) || null,
      getTitle: (value) => `energy ${value}`,
    },
  ];

  weeklyCards.innerHTML = cards.map((card) => renderWeeklyCard(card, weekDates)).join('');
}

function renderWeeklyCard(card, weekDates) {
  const graphWidth = 300;
  const graphHeight = 112;
  const plotStartX = card.labelSpace;
  const rightPadding = 14;
  const topY = 12;
  const bottomY = 92;
  const points = weekDates.map((date, index) => {
    const entry = normalizeEntry(state.entries[dateKey(date)] || {});
    const value = card.getValue(entry);

    if (!value) {
      return null;
    }

    return {
      x: plotStartX + index * ((graphWidth - plotStartX - rightPadding) / 6),
      y: bottomY - (Math.min(value, card.max) - card.min) / (card.max - card.min) * (bottomY - topY),
      value,
    };
  });

  const axis = card.ticks
    .map((tick) => {
      const y = bottomY - (tick.value - card.min) / (card.max - card.min) * (bottomY - topY);
      return `
        <line class="y-grid" x1="${plotStartX}" y1="${y}" x2="${graphWidth - rightPadding}" y2="${y}"></line>
        ${card.showLabels ? `<text class="axis-label" x="0" y="${y + 4}">${tick.label}</text>` : ''}
      `;
    })
    .join('');

  const paths = pathSegmentsForPoints(points);
  const dots = points
    .filter(Boolean)
    .map((point) => `<circle cx="${point.x}" cy="${point.y}" r="6"><title>${card.getTitle(point.value)}</title></circle>`)
    .join('');

  const graphBody = dots
    ? `
      <svg viewBox="0 0 ${graphWidth} ${graphHeight}" aria-label="${card.title} for selected week">
        ${axis}
        ${paths.map((path) => `<path class="sleep-line" d="${path}"></path>`).join('')}
        ${dots}
      </svg>
    `
    : `
      <svg viewBox="0 0 ${graphWidth} ${graphHeight}" aria-label="${card.title} for selected week">
        ${axis}
      </svg>
    `;

  return `
    <section class="weekly-card" style="--label-space: ${card.labelSpace}px; --right-space: ${rightPadding}px">
      <h4>${card.title}</h4>
      <div class="weekly-graph">${graphBody}</div>
      <div class="weekly-labels">
        <span>M</span>
        <span>T</span>
        <span>W</span>
        <span>T</span>
        <span>F</span>
        <span>S</span>
        <span>S</span>
      </div>
    </section>
  `;
}

function stressValue(stressType) {
  const values = {
    restorative: 1,
    balanced: 2,
    stressful: 3,
  };

  return values[stressType] || null;
}

function stressLabel(value) {
  const labels = {
    1: 'restorative',
    2: 'balanced',
    3: 'stressful',
  };

  return labels[value] || '';
}

function renderDayPanel() {
  const selected = state.selectedDate;
  const key = dateKey(selected);
  const entry = normalizeEntry(state.entries[key] || {});

  selectedWeekday.textContent = selected.toLocaleDateString('en-US', { weekday: 'long' });
  selectedDate.textContent = selected.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  renderDayControls();

  sleepHours.value = entry.sleep;

  document.querySelectorAll('input[name="stressType"]').forEach((input) => {
    input.checked = input.value === entry.stressType;
  });

  renderHabits(entry);
  renderRatings('moodRating', 'mood', entry.mood);
  renderRatings('energyRating', 'energy', entry.energy);
}

function renderDayControls() {
  const canMoveForward = startOfDay(state.selectedDate) < startOfDay(new Date());
  nextDay.disabled = !canMoveForward;
  nextDay.classList.toggle('is-hidden', !canMoveForward);
  nextDay.setAttribute('aria-hidden', String(!canMoveForward));
}

function renderHabits(entry) {
  const selectedKey = dateKey(state.selectedDate);
  const visibleHabits = state.habits.filter((habit) => isHabitVisibleOnDate(habit, selectedKey, entry));

  if (!visibleHabits.length) {
    habitList.innerHTML = '<p class="empty-habits">No habits yet.</p>';
    return;
  }

  habitList.innerHTML = '';

  visibleHabits.forEach((habit) => {
    const isEditing = state.editingHabitId === habit.id;
    const row = document.createElement('div');
    row.className = 'habit-row';

    const actions = document.createElement('div');
    actions.className = 'habit-actions';

    if (isEditing) {
      const input = document.createElement('input');
      input.className = 'edit-habit-input';
      input.type = 'text';
      input.value = habit.name;
      input.setAttribute('aria-label', 'Edit habit name');
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          renameHabit(habit.id, input.value);
        }

        if (event.key === 'Escape') {
          cancelHabitRename();
        }
      });

      const save = document.createElement('button');
      save.type = 'button';
      save.className = 'edit-habit';
      save.textContent = 'save';
      save.addEventListener('click', () => renameHabit(habit.id, input.value));

      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'delete-habit';
      cancel.textContent = 'cancel';
      cancel.addEventListener('click', cancelHabitRename);

      actions.append(save, cancel);
      row.append(input, actions);
    } else {
      const toggle = document.createElement('label');
      toggle.className = 'circle-check';
      toggle.innerHTML = `
        <input type="checkbox" name="completedHabit" value="${habit.id}" ${entry.completedHabits.includes(habit.id) ? 'checked' : ''} />
        <span></span>
        <strong>${escapeHtml(habit.name)}</strong>
      `;

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'edit-habit';
      edit.textContent = 'edit';
      edit.addEventListener('click', () => startRenamingHabit(habit.id));

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'delete-habit';
      remove.textContent = 'delete';
      remove.addEventListener('click', () => archiveHabit(habit.id));

      actions.append(edit, remove);
      row.append(toggle, actions);
    }

    habitList.append(row);
  });
}

function renderRatings(containerId, name, selectedValue) {
  const container = document.querySelector(`#${containerId}`);
  container.innerHTML = '';

  for (let value = 1; value <= 5; value++) {
    const label = document.createElement('label');
    label.className = `rating-option${name === 'mood' ? ' face-option' : ''}`;
    label.innerHTML = `
      <input type="radio" name="${name}" value="${value}" ${name === 'mood' ? `aria-label="${moodLabels[value]}"` : ''} ${Number(selectedValue) === value ? 'checked' : ''} />
      ${name === 'mood' ? moodFace(value) : `<span>${value}</span>`}
    `;
    container.append(label);
  }
}

function moodFace(value) {
  return `<span class="mood-face mood-${value}" aria-hidden="true">${faceSvg(value)}</span>`;
}

function calendarMoodFace(value) {
  return `<span class="calendar-mood" aria-label="${moodLabels[value]}">${faceSvg(value)}</span>`;
}

function faceSvg(value) {
  return `
    <svg viewBox="0 0 52 52" role="img">
      <circle cx="26" cy="26" r="21"></circle>
      <circle class="eye" cx="19" cy="21" r="2.4"></circle>
      <circle class="eye" cx="33" cy="21" r="2.4"></circle>
      <path class="mouth" d="${moodMouths[value]}"></path>
    </svg>
  `;
}

function calendarHabitDots(entry) {
  const dots = entry.completedHabits
    .map((habitId) => {
      const habit = state.habits.find((item) => item.id === habitId);
      const label = habit ? ` title="${escapeHtml(habit.name)}"` : '';
      return `<span${label}></span>`;
    })
    .join('');

  return `<span class="calendar-habit-dots" aria-label="${entry.completedHabits.length} habits completed">${dots}</span>`;
}

function renderAnalytics() {
  const monthEntries = entriesForCurrentMonth();
  const sleepValues = monthEntries.map((entry) => Number(entry.sleep)).filter(Boolean);
  const moodValues = monthEntries.map((entry) => Number(entry.mood)).filter(Boolean);
  const energyValues = monthEntries.map((entry) => Number(entry.energy)).filter(Boolean);
  const habitStreaks = habitStreaksForCurrentMonth();

  trackedDaysLabel.textContent = 'tracked days';
  averageSleepLabel.textContent = 'average sleep';
  averageMoodLabel.textContent = 'average mood';
  averageEnergyLabel.textContent = 'average energy';
  popularHabitLabel.textContent = 'most popular habit';
  trackedDays.textContent = monthEntries.length;
  averageSleep.textContent = sleepValues.length ? `${average(sleepValues).toFixed(1)}h` : '--';
  averageMood.textContent = moodValues.length ? average(moodValues).toFixed(1) : '--';
  averageEnergy.textContent = energyValues.length ? average(energyValues).toFixed(1) : '--';
  popularHabit.textContent = mostPopularHabitForMonth(monthEntries);
  currentStreak.textContent = `${habitStreaks.current} days`;
  longestStreak.textContent = `${habitStreaks.longest} days`;
}

function mostPopularHabitForMonth(entries) {
  const totals = {};

  entries.forEach((entry) => {
    entry.completedHabits.forEach((habitId) => {
      totals[habitId] = (totals[habitId] || 0) + 1;
    });
  });

  const mostUsedId = Object.keys(totals).sort((a, b) => totals[b] - totals[a])[0];
  const habit = state.habits.find((item) => item.id === mostUsedId);
  return habit ? habit.name : '--';
}

function habitStreaksForCurrentMonth() {
  const year = state.viewDate.getFullYear();
  const month = state.viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lastDayForCurrentStreak = isCurrentMonth(state.viewDate) ? new Date().getDate() : daysInMonth;
  let current = 0;
  let longest = 0;
  let running = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const hasHabits = hasCompletedHabitOnDate(new Date(year, month, day));
    running = hasHabits ? running + 1 : 0;
    longest = Math.max(longest, running);
  }

  for (let day = lastDayForCurrentStreak; day >= 1; day--) {
    if (!hasCompletedHabitOnDate(new Date(year, month, day))) {
      break;
    }

    current++;
  }

  return { current, longest };
}

function hasCompletedHabitOnDate(date) {
  const entry = normalizeEntry(state.entries[dateKey(date)] || {});
  return entry.completedHabits.length > 0;
}

function saveSelectedDay(event) {
  event.preventDefault();
  const key = dateKey(state.selectedDate);
  const entry = {
    sleep: sleepHours.value,
    stressType: getRadioValue('stressType'),
    completedHabits: [...document.querySelectorAll('input[name="completedHabit"]:checked')].map((input) => input.value),
    mood: getRadioValue('mood'),
    energy: getRadioValue('energy'),
  };

  if (hasEntryData(entry)) {
    state.entries[key] = entry;
  } else {
    delete state.entries[key];
    removeUnusedArchivedHabits();
  }

  persistEntries();
  persistHabits();
  render();
}

function clearSelectedDay() {
  const key = dateKey(state.selectedDate);
  delete state.entries[key];
  removeUnusedArchivedHabits();
  persistEntries();
  persistHabits();
  render();
}

function addHabit() {
  const name = newHabitName.value.trim();

  if (!name) {
    return;
  }

  state.habits.push({
    id: createId(),
    name,
    startDate: null,
    endDate: null,
  });

  newHabitName.value = '';
  persistHabits();
  render();
}

function startRenamingHabit(id) {
  state.editingHabitId = id;
  render();
  document.querySelector('.edit-habit-input')?.focus();
}

function renameHabit(id, name) {
  const habit = state.habits.find((item) => item.id === id);
  const newName = name.trim();

  if (!habit || !newName) {
    return;
  }

  habit.name = newName;
  state.editingHabitId = null;
  persistHabits();
  render();
}

function cancelHabitRename() {
  state.editingHabitId = null;
  render();
}

function archiveHabit(id) {
  const habit = state.habits.find((item) => item.id === id);

  if (!habit) {
    return;
  }

  if (!hasHabitData(id)) {
    state.habits = state.habits.filter((item) => item.id !== id);
    persistHabits();
    render();
    return;
  }

  habit.endDate = dateKey(state.selectedDate);
  persistHabits();
  render();
}

function isHabitVisibleOnDate(habit, key, entry) {
  if (habit.endDate) {
    return entry.completedHabits.includes(habit.id);
  }

  const startsBeforeDate = !habit.startDate || key >= habit.startDate;
  return startsBeforeDate;
}

function hasHabitData(id) {
  return Object.values(state.entries).some((entry) => normalizeEntry(entry).completedHabits.includes(id));
}

function removeUnusedArchivedHabits() {
  state.habits = state.habits.filter((habit) => !habit.endDate || hasHabitData(habit.id));
}

function entriesForCurrentMonth() {
  const prefix = `${state.viewDate.getFullYear()}-${String(state.viewDate.getMonth() + 1).padStart(2, '0')}`;
  return Object.entries(state.entries)
    .filter(([key]) => key.startsWith(prefix))
    .map(([key, value]) => ({ ...normalizeEntry(value), key }))
    .filter(hasEntryData);
}

function normalizeEntry(entry) {
  return {
    sleep: entry.sleep || '',
    stressType: entry.stressType || '',
    completedHabits: entry.completedHabits || entry.habits || [],
    mood: entry.mood || '',
    energy: entry.energy || '',
  };
}

function hasEntryData(entry) {
  const normalized = normalizeEntry(entry);
  return Boolean(
    normalized.sleep ||
    normalized.stressType ||
    normalized.completedHabits.length ||
    normalized.mood ||
    normalized.energy
  );
}

function getRadioValue(name) {
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function isCurrentMonth(date) {
  const today = new Date();
  return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function datesForSelectedWeek() {
  const selected = startOfDay(state.selectedDate);
  const mondayOffset = (selected.getDay() + 6) % 7;
  const monday = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate() - mondayOffset);

  return Array.from({ length: 7 }, (_, index) => (
    new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index)
  ));
}

function pathSegmentsForPoints(points) {
  const segments = [];
  let current = [];

  points.forEach((point) => {
    if (!point) {
      if (current.length > 1) {
        segments.push(pointsToPath(current));
      }
      current = [];
      return;
    }

    current.push(point);
  });

  if (current.length > 1) {
    segments.push(pointsToPath(current));
  }

  return segments;
}

function pointsToPath(points) {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toLowerCase();
}

function loadEntries() {
  return loadJson(STORAGE_KEY, {});
}

function persistEntries() {
  saveJson(STORAGE_KEY, state.entries);
}

function loadHabits() {
  return loadJson(HABITS_KEY, []);
}

function persistHabits() {
  saveJson(HABITS_KEY, state.habits);
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (oldPaletteMap[saved]) {
    return oldPaletteMap[saved];
  }
  return palette.includes(saved) ? saved : palette[4];
}

function persistTheme() {
  localStorage.setItem(THEME_KEY, state.accent);
}

function loadJson(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function sleepMoonColor(hours) {
  const value = Number(hours);
  const ratio = Math.min(Math.max(Number.isFinite(value) ? value / 12 : 0, 0), 1);
  return mixBetweenColors(mixWithWhite(state.accent, 0.58), mixWithBlack(state.accent, 0.22), ratio);
}

function mixBetweenColors(startColor, endColor, amount) {
  const start = colorChannels(startColor);
  const end = colorChannels(endColor);
  const mix = (startValue, endValue) => Math.round(startValue + (endValue - startValue) * amount);
  return `rgb(${mix(start.red, end.red)} ${mix(start.green, end.green)} ${mix(start.blue, end.blue)})`;
}

function colorChannels(color) {
  if (color.startsWith('#')) {
    return hexChannels(color);
  }

  const [red, green, blue] = color.match(/\d+/g).map(Number);
  return { red, green, blue };
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => {
    const replacements = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };

    return replacements[character];
  });
}

function mixWithWhite(hex, amount) {
  const { red, green, blue } = hexChannels(hex);
  const mix = (value) => Math.round(value + (255 - value) * amount);
  return `rgb(${mix(red)} ${mix(green)} ${mix(blue)})`;
}

function mixWithBlack(hex, amount) {
  const { red, green, blue } = hexChannels(hex);
  const mix = (value) => Math.round(value * (1 - amount));
  return `rgb(${mix(red)} ${mix(green)} ${mix(blue)})`;
}

function hexChannels(hex) {
  const clean = hex.replace('#', '');
  return {
    red: parseInt(clean.slice(0, 2), 16),
    green: parseInt(clean.slice(2, 4), 16),
    blue: parseInt(clean.slice(4, 6), 16),
  };
}
