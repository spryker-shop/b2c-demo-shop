import './cart-block.scss';
import register from 'ShopUi/app/registry';
export default register(
    'cart-block',
    () =>
        import(
            /* webpackMode: "lazy" */
            /* webpackChunkName: "cart-block" */
            './cart-block'
        ),
);
