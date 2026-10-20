/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { beforeEach, describe, expect, it } from "vitest";
import "@testing-library/jest-dom/vitest";

import { getRandomIdInjectionToken } from "@freelensapp/random";
import { fireEvent } from "@testing-library/react";
import directoryForKubeConfigsInjectable from "../../../../../../common/app-paths/directory-for-kube-configs/directory-for-kube-configs.injectable";
import directoryForUserDataInjectable from "../../../../../../common/app-paths/directory-for-user-data/directory-for-user-data.injectable";
import openConfirmDialogInjectable from "../../../../../../renderer/components/confirm-dialog/open.injectable";
import { renderFor } from "../../../../../../renderer/components/test-utils/renderFor";
import { getDiForUnitTesting } from "../../../../../../renderer/getDiForUnitTesting";
import addCustomTableColumnInjectable from "../../../../../custom-table-columns/common/add-custom-table-column.injectable";
import customTableColumnsInjectable from "../../../../../custom-table-columns/common/custom-table-columns.injectable";
import { CustomColumns } from "./custom-columns";

import type { DiContainer } from "@ogre-tools/injectable";
import type { RenderResult } from "@testing-library/react";

import type { CustomTableColumn } from "../../../../../custom-table-columns/common/custom-table-column";

describe("custom columns preferences", () => {
  let di: DiContainer;
  let result: RenderResult;
  let confirmations: number;

  const definition = {
    kind: "Node",
    apiVersion: "v1",
    title: "Instance type",
    jsonPath: ".metadata.labels['node.kubernetes.io/instance-type']",
  };

  const storedColumns = () => di.inject(customTableColumnsInjectable).get();
  const add = (overrides: Partial<Omit<CustomTableColumn, "id">> = {}) =>
    di.inject(addCustomTableColumnInjectable)({ ...definition, ...overrides });

  const render = () => {
    result = renderFor(di)(<CustomColumns />);
  };

  beforeEach(() => {
    di = getDiForUnitTesting();
    di.override(directoryForUserDataInjectable, () => "/some-user-store-path");
    di.override(directoryForKubeConfigsInjectable, () => "/some-kube-configs");

    let addedCount = 0;

    di.override(getRandomIdInjectionToken, () => () => `some-id-${++addedCount}`);

    confirmations = 0;

    // Confirming is tested where the dialog lives; here the question only has to be asked.
    di.override(openConfirmDialogInjectable, () => (params: { ok?: () => void }) => {
      confirmations += 1;
      params.ok?.();
    });
  });

  const fillInNewColumn = (fields: Record<string, string>) => {
    for (const [testId, value] of Object.entries(fields)) {
      fireEvent.change(result.getByTestId(testId), { target: { value } });
    }
  };

  const newColumnFields = {
    "new-custom-column-kind": "Pod",
    "new-custom-column-api-version": "v1",
    "new-custom-column-title": "Service account",
    "new-custom-column-json-path": ".spec.serviceAccountName",
  };

  describe("given no columns", () => {
    beforeEach(render);

    it("says where columns are added", () => {
      expect(result.getByTestId("no-custom-columns")).toBeInTheDocument();
    });

    it("offers to add one", () => {
      expect(result.getByTestId("add-custom-column-form")).toBeInTheDocument();
    });

    it("cannot add one before it is described", () => {
      expect(result.getByTestId("add-custom-column")).toBeDisabled();
    });

    describe("given a column is described", () => {
      beforeEach(() => fillInNewColumn(newColumnFields));

      it("adds it", () => {
        fireEvent.click(result.getByTestId("add-custom-column"));

        expect(storedColumns()).toEqual([
          expect.objectContaining({
            kind: "Pod",
            apiVersion: "v1",
            title: "Service account",
            jsonPath: ".spec.serviceAccountName",
          }),
        ]);
      });

      it("places it at the end of its list, since this page cannot offer the columns to sit behind", () => {
        fireEvent.click(result.getByTestId("add-custom-column"));

        expect(storedColumns()[0].after).toBeUndefined();
      });

      it("empties the form afterwards, so the next one starts clean", () => {
        fireEvent.click(result.getByTestId("add-custom-column"));

        expect(result.getByTestId("new-custom-column-title")).toHaveValue("");
      });
    });

    describe("given an expression that is not a path", () => {
      beforeEach(() => fillInNewColumn({ ...newColumnFields, "new-custom-column-json-path": ".metadata[" }));

      it("cannot be added", () => {
        expect(result.getByTestId("add-custom-column")).toBeDisabled();
      });
    });

    describe("given the resource is not named", () => {
      beforeEach(() => fillInNewColumn({ ...newColumnFields, "new-custom-column-kind": "" }));

      it("cannot be added", () => {
        expect(result.getByTestId("add-custom-column")).toBeDisabled();
      });
    });
  });

  describe("given columns of two resources", () => {
    beforeEach(() => {
      add({ title: "Instance type" });
      add({ title: "Node group" });
      add({ kind: "Pod", title: "Service account", jsonPath: ".spec.serviceAccountName" });
      render();
    });

    it("groups them by resource", () => {
      expect(result.getByText("Node (v1)")).toBeInTheDocument();
      expect(result.getByText("Pod (v1)")).toBeInTheDocument();
    });

    it("renames a column once the field is left", () => {
      const input = result.getByTestId("custom-column-title-custom-column:some-id-1");

      fireEvent.change(input, { target: { value: "Renamed" } });
      fireEvent.blur(input);

      expect(storedColumns()[0].title).toBe("Renamed");
    });

    it("keeps the stored name when the field is emptied", () => {
      const input = result.getByTestId("custom-column-title-custom-column:some-id-1");

      fireEvent.change(input, { target: { value: "   " } });
      fireEvent.blur(input);

      expect(storedColumns()[0].title).toBe("Instance type");
    });

    it("corrects an expression once the field is left", () => {
      const input = result.getByTestId("custom-column-json-path-custom-column:some-id-1");

      fireEvent.change(input, { target: { value: ".metadata.name" } });
      fireEvent.blur(input);

      expect(storedColumns()[0].jsonPath).toBe(".metadata.name");
    });

    it("keeps the stored expression when what was typed is not a path", () => {
      const input = result.getByTestId("custom-column-json-path-custom-column:some-id-1");

      fireEvent.change(input, { target: { value: ".metadata[" } });
      fireEvent.blur(input);

      expect(storedColumns()[0].jsonPath).toBe(definition.jsonPath);
    });

    it("moves a column down within its resource", () => {
      fireEvent.click(result.getByTestId("move-down-custom-column-custom-column:some-id-1"));

      expect(storedColumns().map((column) => column.title)).toEqual(["Node group", "Instance type", "Service account"]);
    });

    it("moves a column back up", () => {
      fireEvent.click(result.getByTestId("move-up-custom-column-custom-column:some-id-2"));

      expect(storedColumns().map((column) => column.title)).toEqual(["Node group", "Instance type", "Service account"]);
    });

    it("asks before removing a column", () => {
      fireEvent.click(result.getByTestId("remove-custom-column-custom-column:some-id-1"));

      expect(confirmations).toBe(1);
    });

    it("removes it once that is confirmed", () => {
      fireEvent.click(result.getByTestId("remove-custom-column-custom-column:some-id-1"));

      expect(storedColumns().map((column) => column.title)).toEqual(["Node group", "Service account"]);
    });
  });

  describe("given a column placed after another", () => {
    beforeEach(() => {
      const anchor = add({ title: "Instance type" });

      add({ title: "Node group", after: anchor.id });
      add({ title: "Capacity", after: "status" });
      render();
    });

    it("names a custom anchor by its title rather than its id", () => {
      expect(result.getByText("Placed after Instance type")).toBeInTheDocument();
    });

    it("names an anchor of the list by its column id", () => {
      expect(result.getByText("Placed after status")).toBeInTheDocument();
    });

    it("says when a column is simply last", () => {
      expect(result.getByText("Placed at the end")).toBeInTheDocument();
    });

    it("moves a column to the end", () => {
      fireEvent.click(result.getByTestId("clear-anchor-custom-column-custom-column:some-id-2"));

      expect(storedColumns()[1].after).toBeUndefined();
    });
  });
});
