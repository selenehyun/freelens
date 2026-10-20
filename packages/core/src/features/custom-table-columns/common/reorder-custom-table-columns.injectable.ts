/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { getInjectable } from "@ogre-tools/injectable";
import { runInAction } from "mobx";
import userPreferencesStateInjectable from "../../user-preferences/common/state.injectable";

import type { CustomTableColumn } from "./custom-table-column";

/**
 * Puts the given columns in the given order, leaving every other column where it is.
 *
 * The stored order is what decides how columns that share a place among the built-in ones are laid
 * out next to each other, so reordering is a matter of rewriting it.
 *
 * @see resolveCustomColumnPriorities
 */
export type ReorderCustomTableColumns = (orderedIds: string[]) => void;

const reorderCustomTableColumnsInjectable = getInjectable({
  id: "reorder-custom-table-columns",
  instantiate: (di): ReorderCustomTableColumns => {
    const state = di.inject(userPreferencesStateInjectable);

    return (orderedIds) => {
      const columnsById = new Map(state.customTableColumns.map((column) => [column.id, column]));
      const ordered = orderedIds.map((id) => columnsById.get(id)).filter((column) => column !== undefined);

      if (ordered.length === 0) {
        return;
      }

      const moving = new Set(ordered.map((column) => column.id));
      let next = 0;

      const reordered = state.customTableColumns.map((column): CustomTableColumn => {
        if (!moving.has(column.id)) {
          return column;
        }

        // Each place one of the moved columns occupied is filled by the next one in the new order,
        // which keeps every other column at the index it already had.
        const replacement = ordered[next];

        next += 1;

        return replacement;
      });

      runInAction(() => {
        state.customTableColumns.replace(reordered);
      });
    };
  },
});

export default reorderCustomTableColumnsInjectable;
