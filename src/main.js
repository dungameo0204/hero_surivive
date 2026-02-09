import './style.css' // Import CSS vào JS luôn (tính năng của Vite)
import { Game } from './Game.js';

const canvas = document.getElementById('gameCanvas');
const game = new Game(canvas);

game.start();