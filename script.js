const quizForm = document.querySelector("#quiz form");
const quizResult = document.querySelector("#quiz-result");

if (quizForm && quizResult) {
    const correctAnswers = {
        question1: "Rudolph",
        question2: "Saint Nicholas",
        question3: "A star",
        question4: "Milk and cookies",
        question5: "Germany",
        question6: "Paris"
    };

    quizForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const answers = new FormData(quizForm);
        const score = Object.entries(correctAnswers).reduce(
            (total, [question, answer]) => total + (answers.get(question) === answer ? 1 : 0),
            0
        );

        quizResult.textContent = `You got ${score} out of 6!`;
    });
}

const wishlistForm = document.querySelector("#wishlist-form");
const wishlistInput = document.querySelector("#wishlist-item");
const wishlistItems = document.querySelector("#wishlist-items");
const wishlistEmpty = document.querySelector("#wishlist-empty");

if (wishlistForm && wishlistInput && wishlistItems && wishlistEmpty) {
    let items = [];

    try {
        const savedItems = JSON.parse(localStorage.getItem("christmasWishlist") || "[]");
        if (Array.isArray(savedItems)) {
            items = savedItems.filter((item) => typeof item === "string");
        }
    } catch {
        items = [];
    }

    const renderWishlist = () => {
        wishlistItems.replaceChildren();
        wishlistEmpty.hidden = items.length > 0;

        items.forEach((item, index) => {
            const listItem = document.createElement("li");
            const itemText = document.createElement("span");
            const removeButton = document.createElement("button");

            itemText.textContent = item;
            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.setAttribute("aria-label", `Remove ${item} from wishlist`);
            removeButton.addEventListener("click", () => {
                items.splice(index, 1);
                saveWishlist();
                renderWishlist();
            });

            listItem.append(itemText, removeButton);
            wishlistItems.append(listItem);
        });
    };

    const saveWishlist = () => {
        try {
            localStorage.setItem("christmasWishlist", JSON.stringify(items));
        } catch {
            // The wishlist still works for this visit if browser storage is unavailable.
        }
    };

    wishlistForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const item = wishlistInput.value.trim();

        if (!item) {
            return;
        }

        items.push(item);
        saveWishlist();
        renderWishlist();
        wishlistForm.reset();
        wishlistInput.focus();
    });

    renderWishlist();
}

const gameWheel = document.querySelector("#game-wheel");
const spinWheelButton = document.querySelector("#spin-wheel");
const wheelResult = document.querySelector("#wheel-result");
const gameDialog = document.querySelector("#game-dialog");
const gameTitle = document.querySelector("#game-title");
const gameCategory = document.querySelector("#game-category");
const gamePlayArea = document.querySelector("#game-play-area");
const closeGameButton = document.querySelector("#close-game");

if (gameWheel && spinWheelButton && wheelResult && gameDialog && gameTitle && gameCategory && gamePlayArea && closeGameButton) {
    const miniGames = [
        { title: "Catch the Presents", category: "QUICK REFLEXES", type: "catch" },
        { title: "Holiday Memory Match", category: "TEST YOUR MEMORY", type: "memory" },
        { title: "Christmas Word Scramble", category: "WORD PUZZLE", type: "scramble" },
        { title: "Reindeer Reaction Test", category: "QUICK REFLEXES", type: "reaction" }
    ];
    let wheelRotation = 0;
    let selectedGame = 0;
    let spinFallback;
    let stopCurrentGame = () => {};

    const makeElement = (tagName, className, text) => {
        const element = document.createElement(tagName);
        if (className) element.className = className;
        if (text) element.textContent = text;
        return element;
    };

    const showNextGameChoices = () => {
        const heading = makeElement("h3", "next-game-heading", "Choose your next game");
        const choices = makeElement("div", "next-game-choices");
        miniGames.forEach((game, index) => {
            const button = makeElement("button", "game-action next-game-choice", game.title);
            button.type = "button";
            button.addEventListener("click", () => {
                selectedGame = index;
                wheelResult.textContent = `Next game: ${game.title}!`;
                launchMiniGame();
            });
            choices.append(button);
        });
        gamePlayArea.append(heading, choices);
    };

    const shuffle = (items) => {
        const shuffled = [...items];
        for (let index = shuffled.length - 1; index > 0; index -= 1) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
        }
        return shuffled;
    };

    const startCatchGame = () => {
        let score = 0;
        let seconds = 15;
        const status = makeElement("p", "mini-game-status", `Presents caught: ${score} · Time: ${seconds}s`);
        const stage = makeElement("div", "catch-stage");
        const present = makeElement("button", "catch-target", "🎁");
        present.type = "button";
        present.setAttribute("aria-label", "Catch the present");
        stage.append(present);
        gamePlayArea.append(status, stage);

        const movePresent = () => {
            const maxX = Math.max(0, stage.clientWidth - present.offsetWidth);
            const maxY = Math.max(0, stage.clientHeight - present.offsetHeight);
            present.style.left = `${Math.random() * maxX}px`;
            present.style.top = `${Math.random() * maxY}px`;
        };
        const timer = setInterval(() => {
            seconds -= 1;
            status.textContent = `Presents caught: ${score} · Time: ${seconds}s`;
            if (seconds <= 0) {
                clearInterval(timer);
                present.disabled = true;
                present.hidden = true;
                status.textContent = `Time's up! You caught ${score} presents.`;
                showNextGameChoices();
            }
        }, 1000);
        present.addEventListener("click", () => {
            score += 1;
            status.textContent = `Presents caught: ${score} · Time: ${seconds}s`;
            movePresent();
        });
        movePresent();
        stopCurrentGame = () => clearInterval(timer);
    };

    const startWordScramble = () => {
        const words = [
            { word: "RUDOLPH", clue: "The red-nosed reindeer" },
            { word: "PRESENT", clue: "A gift under the tree" },
            { word: "MISTLETOE", clue: "A plant people hang up at Christmas" },
            { word: "GINGERBREAD", clue: "A spiced festive biscuit" },
            { word: "SNOWFLAKE", clue: "A tiny crystal that falls from the sky" }
        ];
        const selectedWords = shuffle(words).slice(0, 3);
        let round = 0;
        let score = 0;

        const showWord = () => {
            gamePlayArea.replaceChildren();
            if (round >= selectedWords.length) {
                gamePlayArea.append(
                    makeElement("p", "mini-game-status", `You unscrambled ${score} out of ${selectedWords.length} words!`),
                    makeElement("p", "mini-game-message", "Great word work! Spin the wheel to play again.")
                );
                showNextGameChoices();
                return;
            }

            const currentWord = selectedWords[round];
            const letters = shuffle(currentWord.word.split(""));
            if (letters.join("") === currentWord.word) {
                letters.push(letters.shift());
            }
            const scrambledWord = letters.join("");

            const status = makeElement("p", "mini-game-status", `Word ${round + 1} of ${selectedWords.length}`);
            const clue = makeElement("p", "mini-game-message", `Clue: ${currentWord.clue}`);
            const scrambled = makeElement("p", "scrambled-word", scrambledWord);
            const form = makeElement("form", "scramble-form");
            const input = makeElement("input", "scramble-input");
            input.type = "text";
            input.autocomplete = "off";
            input.setAttribute("aria-label", "Your answer");
            input.required = true;
            const submit = makeElement("button", "game-action", "Check answer");
            submit.type = "submit";
            const feedback = makeElement("p", "mini-game-feedback");
            form.append(input, submit);
            gamePlayArea.append(status, clue, scrambled, form, feedback);

            form.addEventListener("submit", (event) => {
                event.preventDefault();
                const isCorrect = input.value.trim().toUpperCase() === currentWord.word;
                if (isCorrect) score += 1;
                input.disabled = true;
                submit.disabled = true;
                feedback.textContent = isCorrect ? "Correct! 🎄" : `The word was ${currentWord.word}.`;
                const nextButton = makeElement("button", "game-action", round === selectedWords.length - 1 ? "See score" : "Next word");
                nextButton.type = "button";
                nextButton.addEventListener("click", () => {
                    round += 1;
                    showWord();
                });
                gamePlayArea.append(nextButton);
            });
            input.focus();
        };

        showWord();
        stopCurrentGame = () => {};
    };

    const startReactionGame = () => {
        let state = "idle";
        let startTime = 0;
        let waitTimer;
        const message = makeElement("p", "mini-game-message", "Click start, then click again as soon as the button turns gold.");
        const status = makeElement("p", "mini-game-status", "Ready when you are!");
        const reactionButton = makeElement("button", "reaction-button", "Start reaction test");
        reactionButton.type = "button";
        gamePlayArea.append(message, status, reactionButton);

        reactionButton.addEventListener("click", () => {
            if (state === "waiting") {
                clearTimeout(waitTimer);
                state = "idle";
                reactionButton.classList.remove("is-ready");
                reactionButton.textContent = "Start again";
                status.textContent = "Too soon! Wait for the gold signal next time.";
                return;
            }

            if (state === "ready") {
                const reactionTime = Math.round(performance.now() - startTime);
                state = "finished";
                reactionButton.disabled = true;
                reactionButton.classList.remove("is-ready");
                reactionButton.textContent = "Try again";
                status.textContent = `Your reaction time: ${reactionTime} milliseconds!`;
                showNextGameChoices();
                return;
            }

            state = "waiting";
            reactionButton.textContent = "Wait for it…";
            status.textContent = "Don't click until the button turns gold!";
            waitTimer = setTimeout(() => {
                state = "ready";
                startTime = performance.now();
                reactionButton.classList.add("is-ready");
                reactionButton.textContent = "CLICK NOW!";
                status.textContent = "Go!";
            }, 1200 + Math.random() * 2300);
        });

        stopCurrentGame = () => clearTimeout(waitTimer);
    };

    const startMemoryGame = () => {
        const symbols = ["🎄", "🎁", "⭐", "🦌"];
        const cards = shuffle([...symbols, ...symbols]);
        const status = makeElement("p", "mini-game-status", "Find all four matching pairs.");
        const grid = makeElement("div", "memory-grid");
        let revealed = [];
        let matchedPairs = 0;
        let locked = false;
        let mismatchTimer;
        gamePlayArea.append(status, grid);

        const hideRevealedCards = () => {
            revealed.forEach((card) => {
                card.textContent = "❄️";
                card.setAttribute("aria-label", "Hidden card");
                card.classList.remove("is-revealed");
            });
            revealed = [];
            locked = false;
        };

        cards.forEach((symbol) => {
            const card = makeElement("button", "memory-card", "❄️");
            card.type = "button";
            card.setAttribute("aria-label", "Hidden card");
            card.addEventListener("click", () => {
                if (locked || card.disabled || revealed.includes(card)) return;
                card.textContent = symbol;
                card.setAttribute("aria-label", `Card showing ${symbol}`);
                card.classList.add("is-revealed");
                revealed.push(card);

                if (revealed.length === 2) {
                    const [first, second] = revealed;
                    if (first.textContent === second.textContent) {
                        first.disabled = true;
                        second.disabled = true;
                        first.classList.add("is-matched");
                        second.classList.add("is-matched");
                        revealed = [];
                        matchedPairs += 1;
                        status.textContent = matchedPairs === symbols.length
                            ? "You found every pair! Merry Christmas! 🎉"
                            : `Pairs found: ${matchedPairs} of ${symbols.length}`;
                        if (matchedPairs === symbols.length) showNextGameChoices();
                    } else {
                        locked = true;
                        mismatchTimer = setTimeout(hideRevealedCards, 750);
                    }
                }
            });
            grid.append(card);
        });

        stopCurrentGame = () => clearTimeout(mismatchTimer);
    };

    const launchMiniGame = () => {
        const game = miniGames[selectedGame];
        gameTitle.textContent = game.title;
        gameCategory.textContent = game.category;
        gamePlayArea.replaceChildren();
        stopCurrentGame();
        if (!gameDialog.open) gameDialog.showModal();

        if (game.type === "catch") startCatchGame();
        if (game.type === "memory") startMemoryGame();
        if (game.type === "scramble") startWordScramble();
        if (game.type === "reaction") startReactionGame();
    };

    const closeMiniGame = () => {
        stopCurrentGame();
        if (gameDialog.open) gameDialog.close();
    };

    gameDialog.addEventListener("close", () => {
        stopCurrentGame();
        gamePlayArea.replaceChildren();
    });
    closeGameButton.addEventListener("click", closeMiniGame);

    spinWheelButton.addEventListener("click", () => {
        if (spinWheelButton.disabled) return;
        selectedGame = Math.floor(Math.random() * miniGames.length);
        const centerAngle = 45 + selectedGame * 90;
        const desiredAngle = (360 - centerAngle + 360) % 360;
        const currentAngle = ((wheelRotation % 360) + 360) % 360;
        const extraRotation = (desiredAngle - currentAngle + 360) % 360;
        wheelRotation += 360 * 5 + extraRotation;
        spinWheelButton.disabled = true;
        wheelResult.textContent = "Spinning the wheel…";

        let finished = false;
        const finishSpin = () => {
            if (finished) return;
            finished = true;
            clearTimeout(spinFallback);
            spinWheelButton.disabled = false;
            wheelResult.textContent = `The wheel chose: ${miniGames[selectedGame].title}!`;
            launchMiniGame();
        };

        gameWheel.addEventListener("transitionend", (event) => {
            if (event.propertyName === "transform") finishSpin();
        }, { once: true });
        gameWheel.style.transform = `rotate(${wheelRotation}deg)`;
        const spinDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 4600;
        spinFallback = setTimeout(finishSpin, spinDuration);
    });
}
