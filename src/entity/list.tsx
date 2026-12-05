import { frontendDataAttr } from "#5vbaqj4pirp3";
import { createElement, Fragment, type ReactNode } from "react";
import { Stack, Text, container } from "#hzrmwbvgt2ax";
import search, { search_panel } from "#xkgew618b00p";
import { toText as text } from "#ndsvdqv80epr";
import { Title } from "#7ly3b59upz0n";

type EntityListLive = {
  event?: string;
  channel: string;
  room: string;
};

type EntityListProps<T> = {
  container?: string;
  description?: ReactNode;
  emptyText?: ReactNode;
  familyKey: string;
  filters?: ReactNode[];
  itemKey?: (item: T, index: number) => string;
  items: T[];
  lang?: string;
  live?: EntityListLive;
  placeholder?: string;
  renderItem: (item: T, index: number) => ReactNode;
  title?: ReactNode;
};

function entityListAnchorId(familyKey: string) {
  return `live-list-${text(familyKey)}`;
}

function listItems<T>(props: EntityListProps<T>) {
  return props.items.map((item, index) => (
      <Fragment key={props.itemKey ? props.itemKey(item, index) : index}>
      {props.renderItem(item, index)}
      </Fragment>
  ));
}

function listHeader<T>(props: EntityListProps<T>) {
  if (!props.title && !props.description) return null;
  return (
    <>
    {props.title ? <Title fit={false}>{props.title}</Title> : null}
    {props.description ? <Text as="p" muted>{props.description}</Text> : null}
    </>
  );
}

function listCard<T>(props: EntityListProps<T>) {
  return container({
      gap: "sm",
      name: props.container,
      children: (
        <>
        {listHeader(props)}
        {props.items.length ? (
            listItems(props)
          ) : (
            <Text as="p" muted>{props.emptyText || "Nothing here yet."}</Text>
        )}
        </>
      ),
  });
}

function listBody<T>(props: EntityListProps<T>, familyKey: string, anchorId: string) {
  if (!props.placeholder) {
    return (
      <Stack gap="sm" id={anchorId}>
      {listCard(props)}
      </Stack>
    );
  }
  return (
    <>
    {search({
          container: props.container,
          familyKey,
          filters: props.filters,
          placeholder: props.placeholder,
    })}
    {search_panel({
          emptyText: props.emptyText,
          familyKey,
          id: anchorId,
          children: listCard(props),
    })}
    </>
  );
}

function liveMarker(live: EntityListLive | undefined, anchorId: string) {
  if (!live || !live.channel || !live.room) return null;
  return createElement("live-list", {
      hidden: true,
      [frontendDataAttr("live-list-anchor")]: anchorId,
      [frontendDataAttr("live-list-channel")]: live.channel,
      [frontendDataAttr("live-list-event")]: text(live.event),
      [frontendDataAttr("live-list-room")]: live.room,
  });
}

function entity_list<T>(props: EntityListProps<T>) {
  const familyKey = text(props.familyKey);
  const anchorId = entityListAnchorId(familyKey);
  return (
    <Stack gap="sm">
    {listBody(props, familyKey, anchorId)}
    {liveMarker(props.live, anchorId)}
    </Stack>
  );
}

const listAnchorId = entityListAnchorId;

export { entity_list, entityListAnchorId, listAnchorId };
export type { EntityListLive, EntityListProps };
export default entity_list;
