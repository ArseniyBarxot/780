const builtInSkins = [
            {
                id: 'default',
                name: 'Дефолт',
                desc: 'Стандартная монетка',
                url: '',
                icon: '🪙'
            },
            {
                id: 'skin1',
                name: 'Арсєній',
                desc: 'Наш любимый ',
                url: '1.jpg',
                icon: '🔥'
            },
            {
                id: 'skin2',
                name: 'Король',
                desc: 'Лежит возле трона',
                url: '3.jpg',
                icon: '🐱'
            },
            {
                id: 'skin3',
                name: 'Джудигопс',
                desc: 'Пися',
                url: '4.jpg',
                icon: '👑'
            },

            {
                id: 'skin4',
                name: 'Аы былят',
                desc: 'льова',
                url: '5.jpg',
                icon: '👑'
            }
        ];

        let state = {
            score: parseInt(localStorage.getItem('ts_score')) || 0,
            energy: parseInt(localStorage.getItem('ts_energy')) || 1000,
            multitapLvl: parseInt(localStorage.getItem('ts_multitap_lvl')) || 1,
            energyLvl: parseInt(localStorage.getItem('ts_energy_lvl')) || 1,
            regLvl: parseInt(localStorage.getItem('ts_reg_lvl')) || 1,
            botLvl: parseInt(localStorage.getItem('ts_bot_lvl')) || 0,
            activeSkinId: localStorage.getItem('ts_active_skin_id') || 'default'
        };

        const config = {
            getBaseMaxEnergy: (lvl) => 500 + (lvl * 500),
            getTapValue: (lvl) => lvl,
            getRegSpeed: (lvl) => lvl,
            getBotPower: (lvl) => lvl * 2,
            getUpgradeCost: (lvl) => Math.round(500 * Math.pow(2.4, lvl - 1)),
            getBotCost: (lvl) => Math.round(1000 * Math.pow(2.8, lvl))
        };

        const ranks = [
            { name: "Бронза", min: 0 }, { name: "Срібло", min: 5000 },
            { name: "Золото", min: 30000 }, { name: "Платина", min: 150000 },
            { name: "Діамант", min: 2000000 }
        ];

        const nodes = {
            score: document.getElementById('score'),
            energy: document.getElementById('energy'),
            maxEnergy: document.getElementById('max-energy'),
            energyFill: document.getElementById('energy-fill'),
            rank: document.getElementById('rank'),
            lvlTap: document.getElementById('lvl-tap'),
            lvlReg: document.getElementById('lvl-reg'),
            lvlBot: document.getElementById('lvl-bot'),
            pfsVal: document.getElementById('pfs-val'),
            coin: document.getElementById('coin'),
            upTap: document.getElementById('up-tap'),
            upEnergy: document.getElementById('up-energy'),
            upReg: document.getElementById('up-reg'),
            upBot: document.getElementById('up-bot'),
            costTap: document.getElementById('cost-tap'),
            costEnergy: document.getElementById('cost-energy'),
            costReg: document.getElementById('cost-reg'),
            costBot: document.getElementById('cost-bot'),
            resetBtn: document.getElementById('reset-game'),
            skinsContainer: document.getElementById('skins-container'),
            navItems: document.querySelectorAll('.nav-item'),
            tabs: document.querySelectorAll('.tab-content')
        };

        function save() {
            localStorage.setItem('ts_score', state.score);
            localStorage.setItem('ts_energy', state.energy);
            localStorage.setItem('ts_multitap_lvl', state.multitapLvl);
            localStorage.setItem('ts_energy_lvl', state.energyLvl);
            localStorage.setItem('ts_reg_lvl', state.regLvl);
            localStorage.setItem('ts_bot_lvl', state.botLvl);
            localStorage.setItem('ts_active_skin_id', state.activeSkinId);
        }

        function renderSkinsMenu() {
            nodes.skinsContainer.innerHTML = '';
            builtInSkins.forEach(skin => {
                const card = document.createElement('div');
                card.className = 'skin-item-card';

                const isCurrent = state.activeSkinId === skin.id;

                let previewHtml = '';
                if(skin.url) {
                    previewHtml = `<div class="skin-preview-box" style="background-image: url('${skin.url}');"></div>`;
                } else {
                    previewHtml = `<div class="skin-preview-box" style="background: linear-gradient(135deg, #ffd700, #ff9000);">${skin.icon}</div>`;
                }

                card.innerHTML = `
                    ${previewHtml}
                    <div class="skin-info">
                        <h3>${skin.name}</h3>
                        <p>${skin.desc}</p>
                    </div>
                    <button class="select-btn ${isCurrent ? 'active-skin' : ''}" data-skin-id="${skin.id}">
                        ${isCurrent ? 'Активно' : 'Вибрати'}
                    </button>
                `;
                nodes.skinsContainer.appendChild(card);
            });

            document.querySelectorAll('.select-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const skinId = btn.dataset.skinId;
                    if(state.activeSkinId !== skinId) {
                        state.activeSkinId = skinId;
                        applySkin();
                        renderSkinsMenu();
                        save();
                    }
                });
            });
        }

        function applySkin() {
            const currentSkin = builtInSkins.find(s => s.id === state.activeSkinId) || builtInSkins[0];
            if (currentSkin.url) {
                nodes.coin.className = 'coin has-image';
                nodes.coin.style.backgroundImage = `url('${currentSkin.url}')`;
            } else {
                nodes.coin.className = 'coin has-no-image';
                nodes.coin.style.backgroundImage = 'none';
            }
        }

        function updateUI() {
            const maxEnergy = config.getBaseMaxEnergy(state.energyLvl);
            const passiveIncome = config.getBotPower(state.botLvl);
            
            if (state.energy > maxEnergy) state.energy = maxEnergy;

            nodes.score.textContent = Math.floor(state.score).toLocaleString();
            nodes.energy.textContent = Math.floor(state.energy);
            nodes.maxEnergy.textContent = maxEnergy;
            nodes.pfsVal.textContent = passiveIncome;
            
            const pct = (state.energy / maxEnergy) * 100;
            nodes.energyFill.style.width = `${pct}%`;

            let currentRank = ranks[0].name;
            for (let i = ranks.length - 1; i >= 0; i--) {
                if (state.score >= ranks[i].min) { currentRank = ranks[i].name; break; }
            }
            nodes.rank.textContent = currentRank;

            nodes.lvlTap.textContent = state.multitapLvl;
            nodes.lvlReg.textContent = state.regLvl;
            nodes.lvlBot.textContent = state.botLvl;

            nodes.costTap.textContent = config.getUpgradeCost(state.multitapLvl).toLocaleString();
            nodes.costEnergy.textContent = config.getUpgradeCost(state.energyLvl).toLocaleString();
            nodes.costReg.textContent = config.getUpgradeCost(state.regLvl).toLocaleString();
            nodes.costBot.textContent = config.getBotCost(state.botLvl).toLocaleString();

            applySkin();
        }

        nodes.navItems.forEach(btn => {
            btn.addEventListener('click', () => {
                nodes.navItems.forEach(b => b.classList.remove('active'));
                nodes.tabs.forEach(t => t.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(btn.dataset.tab).classList.add('active');
            });
        });

        function handleTap(clientX, clientY) {
            let tapValue = config.getTapValue(state.multitapLvl);
            
            if (state.energy >= tapValue) {
                const isCritical = Math.random() < 0.08; 
                if (isCritical) {
                    tapValue *= 5;
                    createFx(clientX, clientY, `🔥 +${tapValue}`);
                } else {
                    createFx(clientX, clientY, `+${tapValue}`);
                }

                state.score += tapValue;
                state.energy -= config.getTapValue(state.multitapLvl); 
                animateCoin(clientX, clientY);
                updateUI();
                save();
            }
        }

        function animateCoin(cx, cy) {
            const rect = nodes.coin.getBoundingClientRect();
            const x = cx - rect.left - rect.width / 2;
            const y = cy - rect.top - rect.height / 2;
            nodes.coin.style.transform = `scale(0.95) rotateX(${-y / 5}deg) rotateY(${x / 5}deg)`;
            setTimeout(() => { nodes.coin.style.transform = ''; }, 80);
        }

        function createFx(x, y, text) {
            const el = document.createElement('div');
            el.className = 'floating-text';
            el.textContent = text;
            if (text.includes('🔥')) el.style.color = '#ff9800';
            el.style.left = `${x - 30}px`;
            el.style.top = `${y - 40}px`;
            document.body.appendChild(el);
            el.addEventListener('animationend', () => el.remove());
        }

        nodes.coin.addEventListener('touchstart', (e) => {
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                handleTap(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
            }
        }, { passive: false });

        nodes.coin.addEventListener('mousedown', (e) => {
            handleTap(e.clientX, e.clientY);
        });

        function buyUpgrade(type) {
            const cost = config.getUpgradeCost(state[type]);
            if (state.score >= cost) {
                state.score -= cost;
                state[type]++;
                updateUI();
                save();
            }
        }

        nodes.upTap.addEventListener('click', () => buyUpgrade('multitapLvl'));
        nodes.upEnergy.addEventListener('click', () => buyUpgrade('energyLvl'));
        nodes.upReg.addEventListener('click', () => buyUpgrade('regLvl'));
        
        nodes.upBot.addEventListener('click', () => {
            const cost = config.getBotCost(state.botLvl);
            if (state.score >= cost) {
                state.score -= cost;
                state.botLvl++;
                updateUI();
                save();
            }
        });

        nodes.resetBtn.addEventListener('click', () => {
            if(confirm("Внатуре хочешь забить хуй?")) {
                localStorage.clear();
                state = { score: 0, energy: 1000, multitapLvl: 1, energyLvl: 1, regLvl: 1, botLvl: 0, activeSkinId: 'default' };
                updateUI();
                renderSkinsMenu();
                save();
                document.querySelector('[data-tab="tab-game"]').click();
            }
        });

        setInterval(() => {
            const maxEnergy = config.getBaseMaxEnergy(state.energyLvl);
            const regSpeed = config.getRegSpeed(state.regLvl);
            const passiveIncome = config.getBotPower(state.botLvl);

            state.score += passiveIncome * 0.1;
            if (state.energy < maxEnergy) {
                state.energy = Math.min(maxEnergy, state.energy + (regSpeed * 0.1));
            }
            
            nodes.score.textContent = Math.floor(state.score).toLocaleString();
            nodes.energy.textContent = Math.floor(state.energy);
            const pct = (state.energy / maxEnergy) * 100;
            nodes.energyFill.style.width = `${pct}%`;
        }, 100);

        setInterval(save, 5000);
        
        updateUI();
        renderSkinsMenu();