/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { getInjectable } from "@ogre-tools/injectable";
import { PreferencePageComponent } from "../../preference-page-component";
import { preferenceItemInjectionToken } from "../preference-item-injection-token";

import type { PreferenceItemComponent, PreferencePage } from "../preference-item-injection-token";

const ColumnsPage: PreferenceItemComponent<PreferencePage> = ({ children, item }) => (
  <PreferencePageComponent title="Columns" id={item.id}>
    {children}
  </PreferencePageComponent>
);

const columnsPreferencePageInjectable = getInjectable({
  id: "columns-preference-page",

  instantiate: () => ({
    kind: "page" as const,
    id: "columns-page",
    parentId: "columns-tab",
    Component: ColumnsPage,
  }),

  injectionToken: preferenceItemInjectionToken,
});

export default columnsPreferencePageInjectable;
