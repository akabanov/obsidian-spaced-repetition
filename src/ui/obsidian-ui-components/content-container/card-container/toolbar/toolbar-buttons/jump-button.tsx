import { t } from "src/lang/helpers";
import SRButtonComponent from "src/ui/sr-button";

export default class JumpButtonComponent extends SRButtonComponent {
    public constructor(
        container: HTMLElement,
        jumpClickHandler: () => Promise<void>,
        closeModal?: () => void,
        classNames?: string[],
    ) {
        super(container, {
            classNames: ["sr-jump-button", ...(classNames ?? [])],
            icon: "file-symlink",
            tooltip: t(closeModal ? "JUMP_TO_AND_CLOSE" : "JUMP_TO"),
            onClick: async () => {
                await jumpClickHandler();
                closeModal?.();
            },
        });
    }
}
