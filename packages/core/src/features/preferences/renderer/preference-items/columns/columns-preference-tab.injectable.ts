/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { getInjectable } from "@ogre-tools/injectable";
import { preferenceItemInjectionToken } from "../preference-item-injection-token";

const columnsPreferenceTabInjectable = getInjectable({
  id: "columns-preference-tab",

  instantiate: () => ({
    kind: "tab" as const,
    id: "columns-tab",
    parentId: "general-tab-group" as const,
    pathId: "columns",
    label: "Columns",
    orderNumber: 45,
  }),

  injectionToken: preferenceItemInjectionToken,
});

export default columnsPreferenceTabInjectable;
