import "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar.css";
import { Platform } from "obsidian";

import { Deck } from "src/data/data-structures/deck/deck";
import { DeckStats } from "src/scheduling/flashcard-review-sequencer";
import DeckInfoComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/deck-info/deck-info";
import BackButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/back-button";
import CardInfoButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/card-info-button";
import CardMenuButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/card-menu-button";
import DeleteButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/delete-button";
import EditButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/edit-button";
import JumpButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/jump-button";
import OpenInBackgroundButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/open-in-background-button";
import ResetButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/reset-button";
import SkipButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/skip-button";
import EmulatedPlatform from "src/utils/platform-detector";

export default class CardToolbarComponent {
    private toolbar: HTMLDivElement;
    private infoSection: DeckInfoComponent;
    private resetButton: ResetButtonComponent;
    private menuButton: CardMenuButtonComponent;

    public constructor(
        parentEl: HTMLElement,
        showDeleteButton: boolean,
        deleteCurrentCard: () => void,
        backToDeckHandler: () => Promise<void>,
        editClickHandler: () => void,
        jumpToCurrentCard: () => Promise<void>,
        displayCurrentCardInfoNotice: () => void,
        skipCurrentCard: () => void,
        onOpenResetModalClick: () => void,
        closeModal?: () => void,
    ) {
        // Build ui
        this.toolbar = parentEl.createDiv();
        this.toolbar.addClass("sr-card-toolbar");
        const isModal = closeModal !== undefined;

        new BackButtonComponent(this.toolbar, async () => await backToDeckHandler(), [
            (EmulatedPlatform().isPhone || Platform.isPhone) && isModal
                ? "mod-raised"
                : "clickable-icon",
        ]);

        const centerSpacer = this.toolbar.createDiv();
        centerSpacer.addClass("sr-flex-spacer");
        centerSpacer.addClass("sr-center-spacer");

        this.infoSection = new DeckInfoComponent(this.toolbar);

        this.toolbar.createDiv().addClass("sr-flex-spacer");

        const isPhone = EmulatedPlatform().isPhone || Platform.isPhone;
        const buttonStyle = isPhone ? "mod-raised" : "clickable-icon";
        // Buttons with this class give way to the menu button on narrow screens
        const actionClasses = [buttonStyle, "sr-card-action"];

        new EditButtonComponent(this.toolbar, editClickHandler, actionClasses);
        new JumpButtonComponent(this.toolbar, jumpToCurrentCard, closeModal, actionClasses);
        if (isModal) {
            new OpenInBackgroundButtonComponent(this.toolbar, jumpToCurrentCard, actionClasses);
        }
        new CardInfoButtonComponent(this.toolbar, displayCurrentCardInfoNotice, actionClasses);
        new SkipButtonComponent(this.toolbar, skipCurrentCard, actionClasses);

        this.toolbar.createDiv("sr-divider");

        this.resetButton = new ResetButtonComponent(
            this.toolbar,
            onOpenResetModalClick,
            actionClasses,
        );
        if (showDeleteButton) {
            new DeleteButtonComponent(this.toolbar, deleteCurrentCard, actionClasses);
        }

        this.menuButton = new CardMenuButtonComponent(
            this.toolbar,
            showDeleteButton,
            isModal,
            true, // isResetButtonDisabled
            deleteCurrentCard,
            editClickHandler,
            jumpToCurrentCard,
            displayCurrentCardInfoNotice,
            skipCurrentCard,
            onOpenResetModalClick,
            closeModal,
            [buttonStyle, "sr-card-menu-button"],
        );

        this.setResetButtonDisabled(true);
    }

    /**
     * Updates the deck info section
     * @param chosenDeck - The chosen deck
     * @param currentDeck - The current deck
     * @param chosenDeckStats - The stats of the chosen deck
     * @param currentDeckStats - The stats of the current deck
     * @param totalCardsInSession - The total number of cards in the session
     * @param totalDecksInSession - The total number of decks in the session
     * @param currentDeckTotalCardsInQueue - The total number of cards in the current deck
     * @param settings - The settings object
     */
    public updateInfo(
        chosenDeck: Deck,
        currentDeck: Deck,
        chosenDeckStats: DeckStats,
        currentDeckStats: DeckStats,
        totalCardsInSession: number,
        totalDecksInSession: number,
        currentDeckTotalCardsInQueue: number,
        flashcardCardOrder: string,
    ) {
        this.infoSection.updateInfo(
            chosenDeck.deckName,
            totalCardsInSession,
            totalCardsInSession - chosenDeckStats.cardsInQueueCount,
            totalDecksInSession,
            totalDecksInSession - chosenDeckStats.decksInQueueOfThisDeckCount,
            currentDeck.deckName,
            currentDeckTotalCardsInQueue,
            currentDeckTotalCardsInQueue - currentDeckStats.cardsInQueueOfThisDeckCount,
            flashcardCardOrder === "EveryCardRandomDeckAndCard",
        );
    }

    /**
     * Sets the reset button disabled state
     * @param disabled - The disabled state
     */
    public setResetButtonDisabled(disabled: boolean) {
        // Not the `disabled` attribute: that would also hide the button's tooltip
        this.resetButton.buttonEl.toggleClass("mod-disabled", disabled);
        this.resetButton.buttonEl.setAttribute("aria-disabled", String(disabled));
        this.menuButton.setResetButtonDisabled(disabled);
    }
}
