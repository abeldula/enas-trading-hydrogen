import {useParams, Form, Await, useRouteLoaderData} from '@remix-run/react';
import useWindowScroll from 'react-use/esm/useWindowScroll';
import {Disclosure} from '@headlessui/react';
import {Suspense, useEffect, useMemo} from 'react';
import {CartForm} from '@shopify/hydrogen';
import {Text, Heading, Section} from '~/components/Text';
import {Link} from '~/components/Link';
import {Cart} from '~/components/Cart';
import {CartLoading} from '~/components/CartLoading';
import {Input} from '~/components/Input';
import {Drawer, useDrawer} from '~/components/Drawer';
import {CountrySelector} from '~/components/CountrySelector';
import {
  IconMenu,
  IconCaret,
  IconLogin,
  IconAccount,
  IconBag,
  IconSearch,
} from '~/components/Icon';
import {useIsHomePath} from '~/lib/utils';
import {useIsHydrated} from '~/hooks/useIsHydrated';
import {useCartFetchers} from '~/hooks/useCartFetchers';

/**
 * @param {LayoutProps}
 */
const ENAS_HEADER_MENU = {
  items: [
    { id: 'home', title: 'Home', to: '/' },
    { 
      id: 'trading-catalog', 
      title: 'Trading Catalog', 
      to: '/collections',
      dropdownItems: [
        { id: 'ev', title: 'EV Motors', to: '/collections/ev-motors' },
        { id: 'wellness', title: 'Wellness & Fitness', to: '/collections/wellness-fitness' },
        { id: 'electronics', title: 'Electronic Accessories', to: '/collections/electronic-accessories' },
        { id: 'digital', title: 'Digital Products', to: '/collections/digital-products' },
      ]
    },
    { id: 'consulting', title: 'Consulting Services', to: '/collections/consulting-packages' }, // 👈 Fixed path to pull your collection packages
    { 
      id: 'about', 
      title: 'About Us', 
      to: '/pages/about-us',
      dropdownItems: [
        { id: 'services', title: 'Our Services', to: '/pages/our-services' },
        { id: 'contact', title: 'Contact Us', to: '/pages/contact-us' },
      ]
    },
    { id: 'insights', title: 'Insights', to: '/pages/insights' },
  ]
};
const ENAS_FOOTER_MENU = {
  items: [
    {
      id: 'corporate',
      title: 'Corporate Divisions',
      items: [
        { id: 'f-catalog', title: 'Trading Catalog', to: '/collections' },
        { id: 'f-wellness', title: 'Wellness & Fitness', to: '/collections/wellness-fitness' },
        { id: 'f-electronics', title: 'Electronic Accessories', to: '/collections/electronic-accessories' },
        { id: 'f-digital', title: 'Digital Products', to: '/collections/digital-products' },
        { id: 'f-ev', title: 'EV Motors', to: '/collections/ev-motors' },
      ]
    },
    {
      id: 'services-info',
      title: 'Our Services & About',
      items: [
        { id: 'f-consulting', title: 'Consulting Services', to: '/pages/consulting-services' },
        { id: 'f-services', title: 'Our Services', to: '/pages/our-services' },
        { id: 'f-about', title: 'About Us', to: '/pages/about-us' },
        { id: 'f-insights', title: 'Insights', to: '/pages/insights' },
        { id: 'f-contact', title: 'Contact Us', to: '/pages/contact-us' },
      ]
    }
  ]
};

export function PageLayout({children, layout}) {
  const {footerMenu} = layout || {};
  const enasTitle = "ENAS TRADING | ኢናስ ትሬዲንግ";

  return (
    <>
      <div className="flex flex-col min-h-screen">
        <div className="">
          <a href="#mainContent" className="sr-only">
            Skip to content
          </a>
        </div>
        <Header title={enasTitle} menu={ENAS_HEADER_MENU} />
        <main role="main" id="mainContent" className="flex-grow">
          {children}
        </main>
      </div>
      {footerMenu && <Footer menu={ENAS_FOOTER_MENU} />}
    </>
  );
}

/**
 * @param {{title: string; menu?: EnhancedMenu}}
 */
function Header({title, menu}) {
  const isHome = useIsHomePath();

  const {
    isOpen: isCartOpen,
    openDrawer: openCart,
    closeDrawer: closeCart,
  } = useDrawer();

  const {
    isOpen: isMenuOpen,
    openDrawer: openMenu,
    closeDrawer: closeMenu,
  } = useDrawer();

  const addToCartFetchers = useCartFetchers(CartForm.ACTIONS.LinesAdd);

  // toggle cart drawer when adding to cart
  useEffect(() => {
    if (isCartOpen || !addToCartFetchers.length) return;
    openCart();
  }, [addToCartFetchers, isCartOpen, openCart]);

  return (
    <>
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
      {menu && (
        <MenuDrawer isOpen={isMenuOpen} onClose={closeMenu} menu={menu} />
      )}
      <DesktopHeader
        isHome={isHome}
        title={title}
        menu={menu}
        openCart={openCart}
      />
      <MobileHeader
        isHome={isHome}
        title={title}
        openCart={openCart}
        openMenu={openMenu}
      />
    </>
  );
}

/**
 * @param {{isOpen: boolean; onClose: () => void}}
 */
function CartDrawer({isOpen, onClose}) {
  const rootData = useRouteLoaderData('root');
  if (!rootData) return null;

  return (
    <Drawer open={isOpen} onClose={onClose} heading="Cart" openFrom="right">
      <div className="grid">
        <Suspense fallback={<CartLoading />}>
          <Await resolve={rootData?.cart}>
            {(cart) => <Cart layout="drawer" onClose={onClose} cart={cart} />}
          </Await>
        </Suspense>
      </div>
    </Drawer>
  );
}

/**
 * @param {{
 *   isOpen: boolean;
 *   onClose: () => void;
 *   menu: EnhancedMenu;
 * }}
 */
export function MenuDrawer({isOpen, onClose, menu}) {
  return (
    <Drawer open={isOpen} onClose={onClose} openFrom="left" heading="Menu">
      <div className="grid">
        <MenuMobileNav menu={menu} onClose={onClose} />
      </div>
    </Drawer>
  );
}

/**
 * @param {{
 *   menu: EnhancedMenu;
 *   onClose: () => void;
 * }}
 */
function MenuMobileNav({menu, onClose}) {
  return (
    <nav className="grid gap-4 p-6 sm:gap-6 sm:px-12 sm:py-8">
      {/* Top level menu items */}
      {(menu?.items || []).map((item) => (
        <span key={item.id} className="block">
          <Link
            to={item.to}
            target={item.target}
            onClick={onClose}
            className={({isActive}) =>
              isActive ? 'pb-1 border-b -mb-px' : 'pb-1'
            }
          >
            <Text as="span" size="copy">
              {item.title}
            </Text>
          </Link>
        </span>
      ))}
    </nav>
  );
}

/**
 * @param {{
 *   title: string;
 *   isHome: boolean;
 *   openCart: () => void;
 *   openMenu: () => void;
 * }}
 */
function MobileHeader({title, isHome, openCart, openMenu}) {
  // useHeaderStyleFix(containerStyle, setContainerStyle, isHome);

  const params = useParams();

  return (
    <header
      role="banner"
      className={`${
        isHome
          ? 'bg-primary/80 dark:bg-contrast/60 text-contrast dark:text-primary shadow-darkHeader'
          : 'bg-contrast/80 text-primary'
      } flex lg:hidden items-center h-nav sticky backdrop-blur-lg z-40 top-0 justify-between w-full leading-none gap-4 px-4 md:px-8`}
    >
      <div className="flex items-center justify-start w-full gap-4">
        <button
          onClick={openMenu}
          className="relative flex items-center justify-center w-8 h-8"
        >
          <IconMenu />
        </button>
        <Form
          method="get"
          action={params.locale ? `/${params.locale}/search` : '/search'}
          className="items-center gap-2 sm:flex"
        >
          <button
            type="submit"
            className="relative flex items-center justify-center w-8 h-8"
          >
            <IconSearch />
          </button>
          <Input
            className={
              isHome
                ? 'focus:border-contrast/20 dark:focus:border-primary/20'
                : 'focus:border-primary/20'
            }
            type="search"
            variant="minisearch"
            placeholder="Search"
            name="q"
          />
        </Form>
      </div>

      <Link
        className="flex items-center self-stretch leading-[3rem] md:leading-[4rem] justify-center flex-grow w-full h-full"
        to="/"
      >
        <Heading
          className="font-bold text-center leading-none"
          as={isHome ? 'h1' : 'h2'}
        >
          {title}
        </Heading>
      </Link>

      <div className="flex items-center justify-end w-full gap-4">
        <AccountLink className="relative flex items-center justify-center w-8 h-8" />
        <CartCount isHome={isHome} openCart={openCart} />
      </div>
    </header>
  );
}

/**
 * @param {{
 *   isHome: boolean;
 *   openCart: () => void;
 *   menu?: EnhancedMenu;
 *   title: string;
 * }}
 */
function DesktopHeader({isHome, menu, openCart, title}) {
  const params = useParams();
  const {y} = useWindowScroll();
  
  return (
    <header
      role="banner"
      className={`${
        isHome
          ? 'bg-primary/80 dark:bg-contrast/60 text-contrast dark:text-primary shadow-darkHeader'
          : 'bg-contrast/80 text-primary'
      } ${!isHome && y > 50 && ' shadow-lightHeader'} hidden h-nav lg:flex items-center sticky transition duration-300 backdrop-blur-lg z-40 top-0 justify-between w-full leading-none gap-8 px-12 py-8`}
    >
      <div className="flex items-center gap-12">
        <Link className="font-bold whitespace-nowrap" to="/" prefetch="intent">
          {title}
        </Link>
        <nav className="flex items-center gap-8">
          {/* Top level menu items */}
          {(menu?.items || []).map((item) => {
            const hasDropdown = item.dropdownItems && item.dropdownItems.length > 0;

            if (hasDropdown) {
              return (
                <div key={item.id} className="relative group py-4">
                  <Link
                    to={item.to}
                    prefetch="intent"
                    className="pb-1 flex items-center gap-1 hover:opacity-80"
                  >
                    <span>{item.title}</span>
                    <span className="text-[10px] opacity-60 transition-transform duration-200 group-hover:rotate-180">▼</span>
                  </Link>
                  
                  {/* Floating Dropdown Box */}
                  <div className="absolute left-0 top-full pt-2 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50 min-w-[240px]">
                    <div className="bg-contrast text-primary dark:bg-primary dark:text-contrast rounded-md shadow-xl border border-primary/10 py-2 flex flex-col">
                      {item.dropdownItems.map((subItem) => (
                        <Link
                          key={subItem.id}
                          to={subItem.to}
                          prefetch="intent"
                          className="px-4 py-2.5 text-sm font-medium hover:bg-primary/5 text-left transition-colors whitespace-nowrap"
                        >
                          {subItem.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                to={item.to}
                target={item.target}
                prefetch="intent"
                className={({isActive}) =>
                  isActive ? 'pb-1 border-b -mb-px font-medium' : 'pb-1 hover:opacity-80'
                }
              >
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="flex items-center gap-1">
        <Form
          method="get"
          action={params.locale ? `/${params.locale}/search` : '/search'}
          className="flex items-center gap-2"
        >
          <Input
            className={
              isHome
                ? 'focus:border-contrast/20 dark:focus:border-primary/20'
                : 'focus:border-primary/20'
            }
            type="search"
            variant="minisearch"
            placeholder="Search"
            name="q"
          />
          <button
            type="submit"
            className="relative flex items-center justify-center w-8 h-8 focus:ring-primary/5"
          >
            <IconSearch />
          </button>
        </Form>
        <AccountLink className="relative flex items-center justify-center w-8 h-8 focus:ring-primary/5" />
        <CartCount isHome={isHome} openCart={openCart} />
      </div>
    </header>
  );
}

/**
 * @param {{className?: string}}
 */
function AccountLink({className}) {
  const rootData = useRouteLoaderData('root');
  const isLoggedIn = rootData?.isLoggedIn;

  return (
    <Link to="/account" className={className}>
      <Suspense fallback={<IconLogin />}>
        <Await resolve={isLoggedIn} errorElement={<IconLogin />}>
          {(isLoggedIn) => (isLoggedIn ? <IconAccount /> : <IconLogin />)}
        </Await>
      </Suspense>
    </Link>
  );
}

/**
 * @param {{
 *   isHome: boolean;
 *   openCart: () => void;
 * }}
 */
function CartCount({isHome, openCart}) {
  const rootData = useRouteLoaderData('root');
  if (!rootData) return null;

  return (
    <Suspense fallback={<Badge count={0} dark={isHome} openCart={openCart} />}>
      <Await resolve={rootData?.cart}>
        {(cart) => (
          <Badge
            dark={isHome}
            openCart={openCart}
            count={cart?.totalQuantity || 0}
          />
        )}
      </Await>
    </Suspense>
  );
}

/**
 * @param {{
 *   count: number;
 *   dark: boolean;
 *   openCart: () => void;
 * }}
 */
function Badge({openCart, dark, count}) {
  const isHydrated = useIsHydrated();

  const BadgeCounter = useMemo(
    () => (
      <>
        <IconBag />
        <div
          className={`${
            dark
              ? 'text-primary bg-contrast dark:text-contrast dark:bg-primary'
              : 'text-contrast bg-primary'
          } absolute bottom-1 right-1 text-[0.625rem] font-medium subpixel-antialiased h-3 min-w-[0.75rem] flex items-center justify-center leading-none text-center rounded-full w-auto px-[0.125rem] pb-px`}
        >
          <span>{count || 0}</span>
        </div>
      </>
    ),
    [count, dark],
  );

  return isHydrated ? (
    <button
      onClick={openCart}
      className="relative flex items-center justify-center w-8 h-8 focus:ring-primary/5"
    >
      {BadgeCounter}
    </button>
  ) : (
    <Link
      to="/cart"
      className="relative flex items-center justify-center w-8 h-8 focus:ring-primary/5"
    >
      {BadgeCounter}
    </Link>
  );
}

/**
 * @param {{menu?: EnhancedMenu}}
 */
function Footer({menu}) {
  const isHome = useIsHomePath();
  
  return (
    <Section
      divider={isHome ? 'none' : 'top'}
      as="footer"
      role="contentinfo"
      className="grid min-h-[25rem] items-start grid-flow-row w-full gap-12 py-12 px-6 md:px-8 lg:px-12 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 bg-primary dark:bg-contrast dark:text-primary text-contrast overflow-hidden"
    >
      {/* Column 1: Custom Navigation Columns */}
      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
        <FooterMenu menu={menu} />
      </div>

      {/* Column 2: About & Socials */}
      <div className="grid gap-4">
        <Heading size="lead" as="h3">ENAS TRADING | ኢናስ ትሬዲንግ</Heading>
        <Text as="p" size="copy" className="opacity-80 text-sm leading-relaxed">
          International Trade & Business Consulting. Leveraging global expertise from Fortune 500 companies to deliver world-class solutions in international trade, business development, and strategic consulting. Your trusted partner for cross-border commerce and business innovation.
        </Text>
        <div className="flex flex-col gap-2 pt-2 text-sm opacity-70">
          <a href="https://www.facebook.com/abel.dula/" target="_blank" rel="noreferrer" className="hover:underline">Facebook</a>
          <a href="https://www.instagram.com/abelaman1/" target="_blank" rel="noreferrer" className="hover:underline">Instagram</a>
          <a href="https://www.youtube.com/@Abel_The_" target="_blank" rel="noreferrer" className="hover:underline">YouTube</a>
          <a href="https://x.com/abeldula" target="_blank" rel="noreferrer" className="hover:underline">X (Twitter)</a>
        </div>
      </div>

      {/* Column 3: Region Selector & Copyright (Separated & Cleared) */}
      <div className="flex flex-col justify-between items-start lg:items-end h-full min-h-[12rem] gap-8">
        <div className="w-full flex justify-start lg:justify-end block mb-4">
          <CountrySelector />
        </div>
        <div className="text-xs opacity-50 space-y-1.5 w-full text-left lg:text-right border-t border-contrast/10 pt-4 mt-auto">
          <p>&copy; {new Date().getFullYear()}, Enas Trading | ኢናስ ትሬዲንግ</p>
          <p className="italic">Powered by Enas Abel Trading</p>
          <p><Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link></p>
        </div>
      </div>
    </Section>
  );
}
/**
 * @param {{item: ChildEnhancedMenuItem}}
 */
function FooterLink({item}) {
  if (item.to.startsWith('http')) {
    return (
      <a href={item.to} target={item.target} rel="noopener noreferrer">
        {item.title}
      </a>
    );
  }

  return (
    <Link to={item.to} target={item.target} prefetch="intent">
      {item.title}
    </Link>
  );
}

/**
 * @param {{menu?: EnhancedMenu}}
 */
function FooterMenu({menu}) {
  const styles = {
    section: 'grid gap-4',
    nav: 'grid gap-2 pb-6',
  };

  return (
    <>
      {(menu?.items || []).map((item) => (
        <section key={item.id} className={styles.section}>
          <Disclosure>
            {({open}) => (
              <>
                <Disclosure.Button className="text-left md:cursor-default">
                  <Heading className="flex justify-between" size="lead" as="h3">
                    {item.title}
                    {item?.items?.length > 0 && (
                      <span className="md:hidden">
                        <IconCaret direction={open ? 'up' : 'down'} />
                      </span>
                    )}
                  </Heading>
                </Disclosure.Button>
                {item?.items?.length > 0 ? (
                  <div
                    className={`${open ? `max-h-48 h-fit` : `max-h-0 md:max-h-fit`} overflow-hidden transition-all duration-300`}
                  >
                    <Suspense data-comment="This suspense fixes a hydration bug in Disclosure.Panel with static prop">
                      <Disclosure.Panel static>
                        <nav className={styles.nav}>
                          {item.items.map((subItem) => (
                            <FooterLink key={subItem.id} item={subItem} />
                          ))}
                        </nav>
                      </Disclosure.Panel>
                    </Suspense>
                  </div>
                ) : null}
              </>
            )}
          </Disclosure>
        </section>
      ))}
    </>
  );
}

/**
 * @typedef {{
 *   children: React.ReactNode;
 *   layout?: LayoutQuery & {
 *     headerMenu?: EnhancedMenu | null;
 *     footerMenu?: EnhancedMenu | null;
 *   };
 * }} LayoutProps
 */

/** @typedef {import('storefrontapi.generated').LayoutQuery} LayoutQuery */
/** @typedef {import('~/lib/utils').EnhancedMenu} EnhancedMenu */
/** @typedef {import('~/lib/utils').ChildEnhancedMenuItem} ChildEnhancedMenuItem */
/** @typedef {import('~/root').RootLoader} RootLoader */
