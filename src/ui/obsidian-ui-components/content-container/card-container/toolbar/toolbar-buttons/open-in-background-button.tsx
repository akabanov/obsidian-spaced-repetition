import { t } from "src/lang/helpers";
import SRButtonComponent from "src/ui/sr-button";

export default class OpenInBackgroundButtonComponent extends SRButtonComponent {
    public constructor(
        container: HTMLElement,
        clickHandler: () => void | Promise<void>,
        classNames?: string[],
    ) {
        super(container, {
            classNames: ["sr-background-button", ...(classNames ?? [])],
            icon: "send-to-back",
            tooltip: t("OPEN_IN_BACKGROUND"),
            onClick: async () => {
                await clickHandler();
            },
        });
    }
}
