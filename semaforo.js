// Constantes y elementos del DOM
const NUM_PHILOSOPHERS = 5;
const philosophers = [];
const chopsticks = [];
const states = ['thinking', 'hungry', 'eating'];
const philosopherElements = Array.from({ length: NUM_PHILOSOPHERS }, (_, i) => document.getElementById(`philo-${i}`));
const chopstickElements = Array.from({ length: NUM_PHILOSOPHERS }, (_, i) => document.getElementById(`stick-${i}`));

// Simulación de semáforos para los palillos
class Semaphore {
    constructor() {
        this.isTaken = false;
    }

    // Simula el "acquire"
    async acquire() {
        while (this.isTaken) {
            await new Promise(resolve => setTimeout(resolve, 10)); // Espera
        }
        this.isTaken = true;
    }

    // Simula el "release"
    release() {
        this.isTaken = false;
    }
}

function updateUI(philosopherId, newState) {
    philosopherElements[philosopherId].className = `philosopher ${newState}`;
    philosopherElements[philosopherId].textContent = `Filósofo ${philosopherId} (${newState})`;
}

function updateChopstickUI(chopstickId, isTaken) {
    if (isTaken) {
        chopstickElements[chopstickId].classList.add('taken');
    } else {
        chopstickElements[chopstickId].classList.remove('taken');
    }
}

// Lógica del filósofo
async function philosopherLogic(id) {
    const leftChopstick = chopsticks[id];
    const rightChopstick = chopsticks[(id + 1) % NUM_PHILOSOPHERS];

    while (true) {
        // 1. Pensando
        updateUI(id, 'thinking');
        await new Promise(resolve => setTimeout(resolve, Math.random() * 3000));

        // 2. Hambriento
        updateUI(id, 'hungry');

        // Solución asimétrica para evitar el deadlock
        let firstStick, secondStick;
        if (id % 2 === 0) { // Filósofos pares toman el izquierdo primero
            firstStick = leftChopstick;
            secondStick = rightChopstick;
        } else { // Filósofos impares toman el derecho primero
            firstStick = rightChopstick;
            secondStick = leftChopstick;
        }

        await firstStick.acquire();
        updateChopstickUI(chopsticks.indexOf(firstStick), true);
        
        await new Promise(resolve => setTimeout(resolve, 100)); // Pequeña pausa
        
        await secondStick.acquire();
        updateChopstickUI(chopsticks.indexOf(secondStick), true);

        // 3. Comiendo
        updateUI(id, 'eating');
        await new Promise(resolve => setTimeout(resolve, Math.random() * 2000));

        // 4. Liberar palillos
        firstStick.release();
        updateChopstickUI(chopsticks.indexOf(firstStick), false);
        secondStick.release();
        updateChopstickUI(chopsticks.indexOf(secondStick), false);
    }
}

// Iniciar la simulación
function startSimulation() {
    document.getElementById('startButton').disabled = true;
    for (let i = 0; i < NUM_PHILOSOPHERS; i++) {
        chopsticks[i] = new Semaphore();
    }
    for (let i = 0; i < NUM_PHILOSOPHERS; i++) {
        philosopherLogic(i);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('startButton').addEventListener('click', startSimulation);
});