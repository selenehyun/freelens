/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { Button } from "@freelensapp/button";
import { Icon } from "@freelensapp/icon";
import { isValidJSONPath } from "@freelensapp/utilities";
import { withInjectables } from "@ogre-tools/injectable-react";
import { observer } from "mobx-react";
import { useEffect, useState } from "react";
import openConfirmDialogInjectable from "../../../../../../renderer/components/confirm-dialog/open.injectable";
import { Input } from "../../../../../../renderer/components/input";
import { inputValidator } from "../../../../../../renderer/components/input/input_validators";
import { SubTitle } from "../../../../../../renderer/components/layout/sub-title";
import addCustomTableColumnInjectable from "../../../../../custom-table-columns/common/add-custom-table-column.injectable";
import customTableColumnsInjectable from "../../../../../custom-table-columns/common/custom-table-columns.injectable";
import removeCustomTableColumnInjectable from "../../../../../custom-table-columns/common/remove-custom-table-column.injectable";
import reorderCustomTableColumnsInjectable from "../../../../../custom-table-columns/common/reorder-custom-table-columns.injectable";
import updateCustomTableColumnInjectable from "../../../../../custom-table-columns/common/update-custom-table-column.injectable";
import styles from "./custom-columns.module.scss";

import type { IComputedValue } from "mobx";

import type { OpenConfirmDialog } from "../../../../../../renderer/components/confirm-dialog/open.injectable";
import type { AddCustomTableColumn } from "../../../../../custom-table-columns/common/add-custom-table-column.injectable";
import type { CustomTableColumn } from "../../../../../custom-table-columns/common/custom-table-column";
import type { RemoveCustomTableColumn } from "../../../../../custom-table-columns/common/remove-custom-table-column.injectable";
import type { ReorderCustomTableColumns } from "../../../../../custom-table-columns/common/reorder-custom-table-columns.injectable";
import type { UpdateCustomTableColumn } from "../../../../../custom-table-columns/common/update-custom-table-column.injectable";

const jsonPathValidator = inputValidator({
  message: () => "Not a valid JSONPath expression",
  validate: (value) => value.length === 0 || isValidJSONPath(value),
});

interface Dependencies {
  columns: IComputedValue<CustomTableColumn[]>;
  addColumn: AddCustomTableColumn;
  updateColumn: UpdateCustomTableColumn;
  removeColumn: RemoveCustomTableColumn;
  reorderColumns: ReorderCustomTableColumns;
  openConfirmDialog: OpenConfirmDialog;
}

interface CustomColumnRowProps {
  column: CustomTableColumn;
  anchorLabel: string | undefined;
  isFirst: boolean;
  isLast: boolean;
  onChange: (changes: Partial<CustomTableColumn>) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
}

const CustomColumnRow = ({
  column,
  anchorLabel,
  isFirst,
  isLast,
  onChange,
  onMove,
  onRemove,
}: CustomColumnRowProps) => {
  const [title, setTitle] = useState(column.title);
  const [jsonPath, setJsonPath] = useState(column.jsonPath);

  // The stored column is the source of truth: it can change from a list's dialog while this page
  // is open, and an edit that is not kept has to fall back to it.
  useEffect(() => {
    setTitle(column.title);
    setJsonPath(column.jsonPath);
  }, [column.title, column.jsonPath]);

  const commitTitle = () => {
    const trimmed = title.trim();

    if (trimmed.length === 0) {
      setTitle(column.title);
    } else if (trimmed !== column.title) {
      onChange({ title: trimmed });
    }
  };

  const commitJsonPath = () => {
    const trimmed = jsonPath.trim();

    if (trimmed.length === 0 || !isValidJSONPath(trimmed)) {
      setJsonPath(column.jsonPath);
    } else if (trimmed !== column.jsonPath) {
      onChange({ jsonPath: trimmed });
    }
  };

  return (
    <div className={styles.row} data-testid={`custom-column-row-${column.id}`}>
      <Input value={title} data-testid={`custom-column-title-${column.id}`} onChange={setTitle} onBlur={commitTitle} />
      <Input
        value={jsonPath}
        validators={jsonPathValidator}
        data-testid={`custom-column-json-path-${column.id}`}
        onChange={setJsonPath}
        onBlur={commitJsonPath}
      />
      <div className={styles.actions}>
        <Icon
          material="arrow_upward"
          small
          interactive={!isFirst}
          disabled={isFirst}
          tooltip="Move up"
          data-testid={`move-up-custom-column-${column.id}`}
          onClick={() => onMove(-1)}
        />
        <Icon
          material="arrow_downward"
          small
          interactive={!isLast}
          disabled={isLast}
          tooltip="Move down"
          data-testid={`move-down-custom-column-${column.id}`}
          onClick={() => onMove(1)}
        />
        <Icon
          material="delete"
          small
          interactive
          tooltip="Remove"
          data-testid={`remove-custom-column-${column.id}`}
          onClick={onRemove}
        />
      </div>
      <div className={styles.position}>
        {anchorLabel ? `Placed after ${anchorLabel}` : "Placed at the end"}
        {anchorLabel && (
          <Icon
            material="close"
            small
            interactive
            tooltip="Place at the end instead"
            data-testid={`clear-anchor-custom-column-${column.id}`}
            onClick={() => onChange({ after: undefined })}
          />
        )}
      </div>
    </div>
  );
};

const AddCustomColumn = ({ onAdd }: { onAdd: AddCustomTableColumn }) => {
  const [kind, setKind] = useState("");
  const [apiVersion, setApiVersion] = useState("");
  const [title, setTitle] = useState("");
  const [jsonPath, setJsonPath] = useState("");

  const canAdd =
    kind.trim().length > 0 &&
    apiVersion.trim().length > 0 &&
    title.trim().length > 0 &&
    jsonPath.trim().length > 0 &&
    isValidJSONPath(jsonPath.trim());

  const add = () => {
    if (!canAdd) {
      return;
    }

    onAdd({
      kind: kind.trim(),
      apiVersion: apiVersion.trim(),
      title: title.trim(),
      jsonPath: jsonPath.trim(),
    });

    setKind("");
    setApiVersion("");
    setTitle("");
    setJsonPath("");
  };

  return (
    <div className={styles.add} data-testid="add-custom-column-form">
      <div className={styles.addFields}>
        <Input placeholder="Kind, e.g. Pod" value={kind} data-testid="new-custom-column-kind" onChange={setKind} />
        <Input
          placeholder="API version, e.g. v1"
          value={apiVersion}
          data-testid="new-custom-column-api-version"
          onChange={setApiVersion}
        />
        <Input
          placeholder="Name, e.g. Instance type"
          value={title}
          data-testid="new-custom-column-title"
          onChange={setTitle}
        />
        <Input
          placeholder="JSONPath, e.g. .spec.nodeName"
          value={jsonPath}
          validators={jsonPathValidator}
          data-testid="new-custom-column-json-path"
          onChange={setJsonPath}
        />
      </div>
      <Button primary label="Add" disabled={!canAdd} data-testid="add-custom-column" onClick={add} />
    </div>
  );
};

const NonInjectedCustomColumns = observer(
  ({ columns, addColumn, updateColumn, removeColumn, reorderColumns, openConfirmDialog }: Dependencies) => {
    const all = columns.get();

    if (all.length === 0) {
      return (
        <section>
          <SubTitle title="Custom columns" />
          <div className={styles.empty} data-testid="no-custom-columns">
            You have not defined any columns yet. Add one below, or from the column menu of a resource list, where the
            value of an expression can be previewed against the items in front of you.
          </div>
          <AddCustomColumn onAdd={addColumn} />
        </section>
      );
    }

    const titlesById = new Map(all.map((column) => [column.id, column.title]));
    const groups = new Map<string, CustomTableColumn[]>();

    for (const column of all) {
      const key = `${column.kind} (${[column.apiVersion].flat().join(", ")})`;

      groups.set(key, [...(groups.get(key) ?? []), column]);
    }

    const move = (group: CustomTableColumn[], index: number, by: -1 | 1) => {
      const reordered = [...group];
      const [moved] = reordered.splice(index, 1);

      reordered.splice(index + by, 0, moved);
      reorderColumns(reordered.map((column) => column.id));
    };

    const confirmRemoval = (column: CustomTableColumn) =>
      openConfirmDialog({
        labelOk: "Remove",
        message: (
          <p>
            {"Remove the column "}
            <b>{column.title}</b>
            {"?"}
          </p>
        ),
        ok: () => removeColumn(column.id),
      });

    return (
      <section>
        <SubTitle title="Custom columns" />
        <p className={styles.empty}>
          A column added from the column menu of a resource list can be previewed against the items in front of you,
          which this page cannot do. One added here is placed at the end of its list.
        </p>

        <AddCustomColumn onAdd={addColumn} />

        {[...groups].map(([key, group]) => (
          <div className={styles.group} key={key}>
            <div className={styles.groupTitle}>{key}</div>
            <div className={styles.rows}>
              {group.map((column, index) => (
                <CustomColumnRow
                  key={column.id}
                  column={column}
                  anchorLabel={column.after ? (titlesById.get(column.after) ?? column.after) : undefined}
                  isFirst={index === 0}
                  isLast={index === group.length - 1}
                  onChange={(changes) => updateColumn(column.id, changes)}
                  onMove={(by) => move(group, index, by)}
                  onRemove={() => confirmRemoval(column)}
                />
              ))}
            </div>
          </div>
        ))}
      </section>
    );
  },
);

export const CustomColumns = withInjectables<Dependencies>(NonInjectedCustomColumns, {
  getProps: (di) => ({
    columns: di.inject(customTableColumnsInjectable),
    addColumn: di.inject(addCustomTableColumnInjectable),
    updateColumn: di.inject(updateCustomTableColumnInjectable),
    removeColumn: di.inject(removeCustomTableColumnInjectable),
    reorderColumns: di.inject(reorderCustomTableColumnsInjectable),
    openConfirmDialog: di.inject(openConfirmDialogInjectable),
  }),
});
