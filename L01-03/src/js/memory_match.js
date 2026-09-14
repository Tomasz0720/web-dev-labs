// ------------------------------------------------------------
// Memory Match
// ------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // Select the board and the buttons
    const board = document.getElementById('board');
    const newGameBtn = document.getElementById('btn-new-game');
    const resetBtn = document.getElementById('btn-reset');

    // Define 8 symbols for matching pairs
    const symbols = ['🍎', '🍌', '🍇', '🍉', '🍒', '🥝', '🍍', '🍑'];

    // Game State
    let flippedCards = [];
    let matchesFound = 0;
    let moves = 0;
    let lockBoard = false;
    let timerInterval = null;
    let elapsedTime = 0;
    let gameStarted = false;
    let currentDeck = [];

    // DOM Elements for Stats
    const movesDisplay = document.getElementById('moves');
    const matchesDisplay = document.getElementById('matches');
    const timeDisplay = document.getElementById('time');
    const messageDiv = document.getElementById('message');

    // Function to start an entirely new game
    function startNewGame() {
        // Reset State
        flippedCards = [];
        matchesFound = 0;
        moves = 0;
        lockBoard = false;
        stopTimer();
        gameStarted = false;
        elapsedTime = 0;

        // Reset UI
        if (movesDisplay) movesDisplay.textContent = moves;
        if (matchesDisplay) matchesDisplay.textContent = matchesFound;
        if (timeDisplay) timeDisplay.textContent = '0';
        if (messageDiv) messageDiv.textContent = '';

        // Clear the board of any existing HTML
        board.innerHTML = '';

        // Create the deck of 16 cards (8 pairs)
        const deck = [...symbols, ...symbols];

        // Shuffle deck randomly (Fisher-Yates Shuffle)
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        // Store the shuffled deck for resetting the same board
        currentDeck = [...deck];

        // Create HTML elements for each card and place them on the board
        createBoardFromDeck(deck);
    }

    // Function to create board HTML from the deck of symbols
    function createBoardFromDeck(deck) {
        deck.forEach(symbol => {
            // Create the card container div
            const card = document.createElement('div');
            card.classList.add('card');

            // Create the card face
            const cardFace = document.createElement('div');
            cardFace.classList.add('card-face');
            cardFace.textContent = symbol;

            // Append the face to the card
            card.appendChild(cardFace);

            // Add the card to the board
            board.appendChild(card);

            // Make it clickable
            card.addEventListener('click', handleCardClick);
        });
    }

    // Function to start the timer
    function startTimer() {
        if (gameStarted) return;
        gameStarted = true;
        elapsedTime = 0;
        timerInterval = setInterval(() => {
            elapsedTime++;
            if (timeDisplay) timeDisplay.textContent = elapsedTime;
        }, 1000);
    }

    // Function to stop the timer
    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    // Function to display win message
    function displayWinMessage() {
        if (messageDiv) {
            messageDiv.textContent = `You won! ${moves} moves, ${elapsedTime} seconds.`;
        }
    }

    // Function to reset game with same board
    function resetSameBoard() {
        // Reset State
        flippedCards = [];
        matchesFound = 0;
        moves = 0;
        lockBoard = false;
        stopTimer();
        gameStarted = false;
        elapsedTime = 0;

        // Reset UI
        if (movesDisplay) movesDisplay.textContent = moves;
        if (matchesDisplay) matchesDisplay.textContent = matchesFound;
        if (timeDisplay) timeDisplay.textContent = '0';
        if (messageDiv) messageDiv.textContent = '';

        // Clear all card states
        board.querySelectorAll('.card').forEach(card => {
            card.classList.remove('flipped', 'matched', 'wrong');
        });
    }

    function handleCardClick(event) {
        // Stop if board is locked or clicked same card
        if (lockBoard) return;
        const card = event.currentTarget;
        if (card === flippedCards[0] || card.classList.contains('matched')) return;

        // Start timer when first card is flipped
        if (flippedCards.length === 0) {
            startTimer();
        }

        // Flip logic
        card.classList.add('flipped');
        flippedCards.push(card);

        // Check for match
        if (flippedCards.length === 2) {
            moves++;
            if (movesDisplay) movesDisplay.textContent = moves;
            checkForMatch();
        }
    }

    // Function to check if the two flipped cards match
    function checkForMatch() {
        const [card1, card2] = flippedCards;
        const symbol1 = card1.querySelector('.card-face').textContent;
        const symbol2 = card2.querySelector('.card-face').textContent;

        if (symbol1 === symbol2) {
            disableCards();
        } else {
            unflipCards();
        }
    }

    // Function to disable matched cards
    function disableCards() {
        flippedCards.forEach(card => card.classList.add('matched'));
        matchesFound++;
        if (matchesDisplay) matchesDisplay.textContent = matchesFound;

        // Check if game is won
        if (matchesFound === symbols.length) {
            stopTimer();
            displayWinMessage();
        }

        resetBoardState();
    }

    // Function to unflip cards that do not match
    function unflipCards() {
        lockBoard = true;

        // Briefly apply .wrong
        flippedCards.forEach(card => card.classList.add('wrong'));

        setTimeout(() => {
            flippedCards.forEach(card => card.classList.remove('flipped', 'wrong'));
            resetBoardState();
        }, 1000);
    }

    // Function to reset the flipped cards and unlock the board
    function resetBoardState() {
        flippedCards = [];
        lockBoard = false;
    }

    // Initialize the game when the page loads
    startNewGame();

    // Attach event listener to the "New Game" button
    if (newGameBtn) {
        newGameBtn.addEventListener('click', startNewGame);
    }

    // Attach event listener to the "Reset (Same Board)" button
    if (resetBtn) {
        resetBtn.addEventListener('click', resetSameBoard);
    }
});

