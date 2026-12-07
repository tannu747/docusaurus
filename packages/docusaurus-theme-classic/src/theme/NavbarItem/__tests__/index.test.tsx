/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
// @vitest-environment jsdom

import {afterEach, describe, expect, it, vi} from 'vitest';
import type {ReactNode} from 'react';
import path from 'node:path';
import fs from 'node:fs/promises';
import {cleanup, render} from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import {StaticRouter} from 'react-router-dom';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {Context as DocusaurusContextProvider} from '../../../../../docusaurus/src/client/docusaurusContext';
import HtmlNavbarItem from '../HtmlNavbarItem';
import DefaultNavbarItem from '../DefaultNavbarItem';
import DropdownNavbarItem from '../DropdownNavbarItem';
import type {DocusaurusContext} from '@docusaurus/types';

window.docusaurus = {
  prefetch: vi.fn(),
  preload: vi.fn(),
};

function createDocusaurusContext(): DocusaurusContext {
  return {
    siteConfig: {
      baseUrl: '/',
      trailingSlash: undefined,
      future: {
        // eslint-disable-next-line camelcase
        experimental_router: 'browser',
      },
      themeConfig: {
        navbar: {
          items: [],
        },
      },
    },
    i18n: {
      currentLocale: 'en',
      defaultLocale: 'en',
      locales: ['en'],
      localeConfigs: {
        en: {
          label: 'English',
          direction: 'ltr',
          htmlLang: 'en',
          calendar: 'gregory',
          path: 'en',
        },
      },
    },
  } as unknown as DocusaurusContext;
}

function TestProviders({
  children,
  pathname = '/',
}: {
  children?: ReactNode;
  pathname?: string;
}) {
  return (
    <StaticRouter location={{pathname}}>
      <DocusaurusContextProvider value={createDocusaurusContext()}>
        {children}
      </DocusaurusContextProvider>
    </StaticRouter>
  );
}

describe('NavbarItem consistent style classes', () => {
  afterEach(cleanup);

  describe('HtmlNavbarItem', () => {
    it('renders consistent ThemeClassNames on desktop top navbar', () => {
      const {container} = render(
        <HtmlNavbarItem
          value='<a class="navbar__link menu__link" href="/test">Test</a>'
          className="custom-html"
        />,
      );
      const item = container.firstElementChild!;
      expect(item.tagName).toBe('DIV');
      expect(item).toHaveClass(
        ThemeClassNames.layout.navbar.item,
        ThemeClassNames.layout.navbar.htmlItem,
        'navbar__item',
        'custom-html',
      );
      expect(item).not.toHaveClass('menu__list-item');
    });

    it('renders consistent ThemeClassNames and li element in mobile menu', () => {
      const {container} = render(
        <HtmlNavbarItem
          mobile
          value='<a class="navbar__link menu__link" href="/test">Test</a>'
          className="custom-html"
        />,
      );
      const item = container.firstElementChild!;
      expect(item.tagName).toBe('LI');
      expect(item).toHaveClass(
        ThemeClassNames.layout.navbar.item,
        ThemeClassNames.layout.navbar.htmlItem,
        'menu__list-item',
        'custom-html',
      );
      expect(item).not.toHaveClass('navbar__item');
    });

    it('renders dropdown subitems without top-level navbar item class', () => {
      const desktop = render(
        <HtmlNavbarItem
          isDropdownItem
          value="<span>Sub</span>"
          className="custom-sub"
        />,
      );
      const desktopItem = desktop.container.firstElementChild!;
      expect(desktopItem.tagName).toBe('LI');
      expect(desktopItem).toHaveClass(
        ThemeClassNames.layout.navbar.htmlItem,
        'custom-sub',
      );
      expect(desktopItem).not.toHaveClass(
        ThemeClassNames.layout.navbar.item,
        'navbar__item',
        'menu__list-item',
      );
      desktop.unmount();

      const mobile = render(
        <HtmlNavbarItem
          mobile
          isDropdownItem
          value="<span>Sub</span>"
          className="custom-sub"
        />,
      );
      const mobileItem = mobile.container.firstElementChild!;
      expect(mobileItem.tagName).toBe('LI');
      expect(mobileItem).toHaveClass(
        ThemeClassNames.layout.navbar.htmlItem,
        'menu__list-item',
        'custom-sub',
      );
      expect(mobileItem).not.toHaveClass(
        ThemeClassNames.layout.navbar.item,
        'navbar__item',
      );
    });
  });

  describe('DefaultNavbarItem', () => {
    it('applies consistent ThemeClassNames on desktop and mobile', () => {
      const desktop = render(
        <TestProviders>
          <DefaultNavbarItem label="Docs" to="/docs" className="custom-link" />
        </TestProviders>,
      );
      const desktopLink = desktop.getByRole('link', {name: 'Docs'});
      expect(desktopLink).toHaveClass(
        ThemeClassNames.layout.navbar.item,
        ThemeClassNames.layout.navbar.link,
        'navbar__item',
        'navbar__link',
        'custom-link',
      );
      desktop.unmount();

      const mobile = render(
        <TestProviders>
          <DefaultNavbarItem
            mobile
            label="Docs"
            to="/docs"
            className="custom-link"
          />
        </TestProviders>,
      );
      const mobileLi = mobile.container.firstElementChild!;
      const mobileLink = mobile.getByRole('link', {name: 'Docs'});
      expect(mobileLi.tagName).toBe('LI');
      expect(mobileLi).toHaveClass(
        ThemeClassNames.layout.navbar.item,
        'menu__list-item',
      );
      expect(mobileLink).toHaveClass(
        ThemeClassNames.layout.navbar.link,
        'menu__link',
        'custom-link',
      );
    });

    it('does not apply top-level ThemeClassNames to dropdown subitems', () => {
      const desktop = render(
        <TestProviders>
          <DefaultNavbarItem
            isDropdownItem
            label="Sub"
            to="/sub"
            className="custom-sub"
          />
        </TestProviders>,
      );
      const desktopLink = desktop.getByRole('link', {name: 'Sub'});
      expect(desktopLink).toHaveClass('dropdown__link', 'custom-sub');
      expect(desktopLink).not.toHaveClass(
        ThemeClassNames.layout.navbar.item,
        ThemeClassNames.layout.navbar.link,
      );
      desktop.unmount();

      const mobile = render(
        <TestProviders>
          <DefaultNavbarItem
            mobile
            isDropdownItem
            label="Sub"
            to="/sub"
            className="custom-sub"
          />
        </TestProviders>,
      );
      const mobileLi = mobile.container.firstElementChild!;
      const mobileLink = mobile.getByRole('link', {name: 'Sub'});
      expect(mobileLi).toHaveClass('menu__list-item');
      expect(mobileLi).not.toHaveClass(ThemeClassNames.layout.navbar.item);
      expect(mobileLink).toHaveClass('menu__link', 'custom-sub');
      expect(mobileLink).not.toHaveClass(ThemeClassNames.layout.navbar.link);
    });
  });

  describe('DropdownNavbarItem', () => {
    it('applies consistent ThemeClassNames on desktop and mobile', () => {
      const desktop = render(
        <TestProviders>
          <DropdownNavbarItem
            label="More"
            className="custom-dropdown"
            items={[{label: 'Child', to: '/child'}]}
          />
        </TestProviders>,
      );
      const desktopContainer = desktop.container.firstElementChild!;
      const desktopToggle = desktop.getByRole('button', {name: 'More'});
      expect(desktopContainer).toHaveClass(
        ThemeClassNames.layout.navbar.item,
        'navbar__item',
        'dropdown',
      );
      expect(desktopToggle).toHaveClass(
        ThemeClassNames.layout.navbar.link,
        'navbar__link',
        'custom-dropdown',
      );
      desktop.unmount();

      const mobile = render(
        <TestProviders>
          <DropdownNavbarItem
            mobile
            label="More"
            className="custom-dropdown"
            items={[{label: 'Child', to: '/child'}]}
          />
        </TestProviders>,
      );
      const mobileContainer = mobile.container.firstElementChild!;
      const mobileToggle = mobile.getByRole('button', {name: 'More'});
      expect(mobileContainer).toHaveClass(
        ThemeClassNames.layout.navbar.item,
        'menu__list-item',
      );
      expect(mobileToggle).toHaveClass(
        ThemeClassNames.layout.navbar.link,
        'menu__link',
        'custom-dropdown',
      );
    });
  });

  describe('Infima navbar and menu CSS scoping', () => {
    it('scopes navbar item/link and menu item/link classes to their containers', async () => {
      const infimaDistCss = await fs.readFile(
        path.resolve(
          import.meta.dirname,
          '../../../../../docusaurus-infima/dist/infima.css',
        ),
        'utf8',
      );

      expect(infimaDistCss).toContain(':where(.navbar__items) .navbar__item');
      expect(infimaDistCss).toContain(':where(.navbar__items) .navbar__link');
      expect(infimaDistCss).toContain(':where(.menu) .menu__list-item');
      expect(infimaDistCss).toContain(':where(.menu) .menu__link');
      expect(infimaDistCss).not.toMatch(/^\.navbar__item\s*\{/m);
      expect(infimaDistCss).not.toMatch(/^\.navbar__link\s*\{/m);
      expect(infimaDistCss).not.toMatch(/^\.menu__link\s*\{/m);
    });
  });
});
