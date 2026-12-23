import { t } from "src/lang/helpers";
import SRButtonComponent from "src/ui/sr-button";

export default class DeleteButtonComponent extends SRButtonComponent {
    public constructor(
        container: HTMLElement,
        clickHandler: () => void | Promise<void>,
        classNames?: string[],
    ) {
        super(container, {
            classNames: ["sr-delete-button", "mod-warning", ...(classNames ?? [])],
            icon: "trash-2",
            tooltip: t("DELETE_CARD"),
            onClick: async () => {
                await clickHandler();
            },
        });
    }
}
