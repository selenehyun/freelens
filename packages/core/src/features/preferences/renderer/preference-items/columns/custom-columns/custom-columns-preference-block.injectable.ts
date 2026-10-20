/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { getInjectable } from "@ogre-tools/injectable";
import { preferenceItemInjectionToken } from "../../preference-item-injection-token";
import { CustomColumns } from "./custom-columns";

const customColumnsPreferenceBlockInjectable = getInjectable({
  id: "custom-columns-preference-item",

  instantiate: () => ({
    kind: "block" as const,
    id: "custom-columns",
    parentId: "columns-page",
    orderNumber: 10,
    Component: CustomColumns,
  }),

  injectionToken: preferenceItemInjectionToken,
});

export default customColumnsPreferenceBlockInjectable;
