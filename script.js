class HabitTracker {
    constructor() {
        this.habits = JSON.parse(localStorage.getItem('habits')) || [];
        this.init();
    }

    init() {
        this.renderHabits();
        document.getElementById('addHabitBtn').addEventListener('click', () => this.openModal());
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        document.getElementById('saveHabitBtn').addEventListener('click', () => this.addHabit());
        document.getElementById('habitInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addHabit();
        });
        window.addEventListener('click', (e) => {
            if (e.target.id === 'modal') this.closeModal();
        });
    }

    openModal() {
        document.getElementById('modal').style.display = 'block';
        document.getElementById('habitInput').focus();
    }

    closeModal() {
        document.getElementById('modal').style.display = 'none';
        document.getElementById('habitInput').value = '';
    }

    addHabit() {
        const input = document.getElementById('habitInput');
        const name = input.value.trim();
        if (!name) return;

        this.habits.push({
            id: Date.now(),
            name,
            completions: {}
        });
        this.save();
        this.renderHabits();
        this.closeModal();
    }

    deleteHabit(id) {
        if (!confirm('Delete this habit?')) return;
        this.habits = this.habits.filter(h => h.id !== id);
        this.save();
        this.renderHabits();
    }

    toggleCompletion(id) {
        const habit = this.habits.find(h => h.id === id);
        const today = new Date().toISOString().split('T')[0];
        
        if (habit.completions[today]) {
            delete habit.completions[today];
        } else {
            habit.completions[today] = true;
        }
        this.save();
        this.renderHabits();
    }

    getStreak(habit) {
        const dates = Object.keys(habit.completions).sort().reverse();
        if (dates.length === 0) return 0;

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i <= 365; i++) {
            const checkDate = new Date(today);
            checkDate.setDate(today.getDate() - i);
            const dateStr = checkDate.toISOString().split('T')[0];
            
            if (habit.completions[dateStr]) {
                streak++;
            } else if (i > 0) {
                break;
            }
        }
        return streak;
    }

    getCompletionRate(habit) {
        const total = Object.keys(habit.completions).length;
        const days = Math.max(1, Math.ceil((Date.now() - habit.id) / (1000 * 60 * 60 * 24)));
        return Math.round((total / Math.min(days, 365)) * 100);
    }

    generateHeatmap(habit) {
        const grid = document.createElement('div');
        grid.className = 'heatmap-grid';
        
        const today = new Date();
        const days = 365;
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';
            cell.dataset.date = dateStr;
            
            if (habit.completions[dateStr]) {
                cell.classList.add('level-5');
            }
            
            grid.appendChild(cell);
        }
        
        return grid;
    }

    renderHabits() {
        const container = document.getElementById('habitsList');
        container.innerHTML = '';

        if (this.habits.length === 0) {
            container.innerHTML = '<div style="text-align:center;color:white;font-size:1.2rem;margin-top:50px;">No habits yet. Add one to get started!</div>';
            return;
        }

        this.habits.forEach(habit => {
            const card = document.createElement('div');
            card.className = 'habit-card';

            const today = new Date().toISOString().split('T')[0];
            const isCheckedToday = habit.completions[today];
            const streak = this.getStreak(habit);
            const rate = this.getCompletionRate(habit);
            const total = Object.keys(habit.completions).length;

            card.innerHTML = `
                <div class="habit-header">
                    <h2 class="habit-title">${habit.name}</h2>
                    <div class="habit-actions">
                        <button class="btn-check ${isCheckedToday ? 'checked' : ''}" data-id="${habit.id}">
                            ${isCheckedToday ? '✓ Done' : 'Mark Done'}
                        </button>
                        <button class="btn-delete" data-id="${habit.id}">Delete</button>
                    </div>
                </div>
                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-label">Current Streak</div>
                        <div class="stat-value">${streak} 🔥</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Total Days</div>
                        <div class="stat-value">${total}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Completion Rate</div>
                        <div class="stat-value">${rate}%</div>
                    </div>
                </div>
                <div class="heatmap"></div>
            `;

            card.querySelector('.heatmap').appendChild(this.generateHeatmap(habit));
            
            card.querySelector('.btn-check').addEventListener('click', () => this.toggleCompletion(habit.id));
            card.querySelector('.btn-delete').addEventListener('click', () => this.deleteHabit(habit.id));

            container.appendChild(card);
        });
    }

    save() {
        localStorage.setItem('habits', JSON.stringify(this.habits));
    }
}

new HabitTracker();
