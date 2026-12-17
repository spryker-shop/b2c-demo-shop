import Component from 'ShopUi/models/component';
import AjaxProvider from 'ShopUi/components/molecules/ajax-provider/ajax-provider';
import { get as config } from 'ShopUi/app/config';
import { error } from 'ShopUi/app/logger';

const REMOVE_TRIGGER_ATTRIBUTE = 'data-mini-cart-remove';
const CART_PAGE_PROVIDER_SELECTOR = '.js-page-layout-cart__provider';
const NAV_OVERLAY_TAG_NAME = 'nav-overlay';
const HIDDEN_CLASS_NAME = 'is-hidden';

export default class CartBlock extends Component {
    protected readyCallback(): void {}

    protected init(): void {
        this.addEventListener('click', (event: Event) => this.onClick(event));
    }

    protected onClick(event: Event): void {
        const trigger = (event.target as HTMLElement).closest(`[${REMOVE_TRIGGER_ATTRIBUTE}]`);
        const form = trigger?.closest('form');

        if (!form) {
            return;
        }

        event.preventDefault();

        this.keepOpenUntilLeft();
        this.removeItem(form).catch((reason: unknown) =>
            error(`Cart block: removing the item via ${form.action} failed (${reason}).`),
        );
    }

    protected keepOpenUntilLeft(): void {
        const navOverlay = this.closest(NAV_OVERLAY_TAG_NAME);
        const triggerClassName = navOverlay?.getAttribute('trigger-open-class-name');
        const activeLinkClassName = navOverlay?.getAttribute('active-link');
        const overlayClassName = navOverlay?.getAttribute('overlay-class-name');
        const overlay = overlayClassName ? document.getElementsByClassName(overlayClassName).item(0) : null;

        if (!triggerClassName || !activeLinkClassName || !overlay || this.classList.contains(HIDDEN_CLASS_NAME)) {
            return;
        }

        const openTriggerIndex = Array.from(document.getElementsByClassName(triggerClassName)).findIndex(
            (trigger: Element) => trigger.classList.contains(activeLinkClassName),
        );
        const reopen = (): void => {
            if (!document.querySelector(this.name)?.classList.contains(HIDDEN_CLASS_NAME)) {
                return;
            }

            document
                .getElementsByClassName(triggerClassName)
                .item(openTriggerIndex)
                ?.dispatchEvent(new MouseEvent('mouseenter'));
        };

        document.addEventListener(config().events.mount, reopen);
        overlay.addEventListener('mouseenter', () => document.removeEventListener(config().events.mount, reopen), {
            once: true,
        });
    }

    protected async removeItem(form: HTMLFormElement): Promise<void> {
        const cartPageProvider = document.querySelector<AjaxProvider>(CART_PAGE_PROVIDER_SELECTOR);

        if (cartPageProvider) {
            cartPageProvider.setAttribute('url', form.action);
            cartPageProvider.setAttribute('method', 'POST');
            await cartPageProvider.fetch(new FormData(form));

            return;
        }

        const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });

        if (!response.ok) {
            throw new Error(`the server answered ${response.status}`);
        }

        const { applyOutOfBandFragments } = await import(
            /* webpackMode: "lazy" */
            /* webpackChunkName: "ajax-renderer" */
            'ShopUi/models/fragments'
        );

        applyOutOfBandFragments(await response.text());
    }
}
