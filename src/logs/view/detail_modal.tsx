import { frontendClassName, frontendClassNames, frontendDataAttr } from "#5vbaqj4pirp3";
import { copy_button } from "#k632wzgl64a3";
import { code_block } from "#c55llzkpl4ob";
import { ModalContent, ModalRoot } from "#2eo44c56ebfi";
import {
  InlineRow,
  Stack,
  Text,
  container,
  primitiveStackClassName,
} from "#hzrmwbvgt2ax";
import { Title } from "#7ly3b59upz0n";

function copyAction(target: string, title: string, tooltip: string) {
  return copy_button({
      size: "sm",
      target,
      title,
      tooltip,
  });
}

function summaryRow(label: string, id: string) {
  return (
    <InlineRow className={frontendClassName("lh-xs")} gap="xs">
    <Text as="strong" className={frontendClassName("lh-xs")} muted>{label}:</Text>
    <Text breakWord className={frontendClassName("lh-xs")} id={id}></Text>
    </InlineRow>
  );
}

function detailSummary(model: any) {
  return container({
      className: "log-detail-summary",
      gap: "xs",
      name: model.container,
      children: (
        <>
        {summaryRow(model.t("timestamp"), model.ids.detailTimestamp)}
        {summaryRow(model.t("level"), model.ids.detailLevel)}
        {summaryRow(model.t("group"), model.ids.detailGroup)}
        {summaryRow(model.t("source"), model.ids.detailSource)}
        </>
      ),
  });
}

function detailTitle(model: any) {
  return (
    <Stack className={frontendClassName("title-desc")} gap="sm">
    <InlineRow gap="sm">
    <Title fit={false}>{model.t("logEntry")}</Title>
    <div className={frontendClassName("right")}>
    {copyAction(
        `#${model.ids.detailRaw}`,
        model.t("copyLogEntry"),
        model.t("copyLogEntry"),
    )}
    </div>
    </InlineRow>
    <Text muted>{model.t("logEntryDescription")}</Text>
    </Stack>
  );
}

function textDetailSection(
  label: string,
  id: string,
  title: string,
  tooltip: string,
  name: string,
) {
  return container({
      gap: "xs",
      name,
      children: (
        <>
        <InlineRow gap="sm">
        <span className={frontendClassName("label")}>{label}</span>
        <div className={frontendClassName("right")}>{copyAction(`#${id}`, title, tooltip)}</div>
        </InlineRow>
        <p id={id} className={frontendClassName("log-detail-message")}></p>
        </>
      ),
  });
}

function codeDetailSection(
  label: string,
  id: string,
  title: string,
  tooltip: string,
  attrs: any,
  name: string,
) {
  return container({
      id: attrs.wrapId,
      gap: "xs",
      name,
      children: (
        <>
        <InlineRow gap="sm">
        <span className={frontendClassName("label")}>{label}</span>
        <div className={frontendClassName("right")}>{copyAction(`#${id}`, title, tooltip)}</div>
        </InlineRow>
        {code_block({
              codeProps: attrs.codeProps,
              container: name,
              id,
              language: "json",
        })}
        </>
      ),
  });
}

function logDetailModal(model: any) {
  return (
    <ModalRoot id={model.ids.detailModal}>
    <ModalContent className={primitiveStackClassName({ className: frontendClassNames("width-xl3", "height-xl4", "scroll"), gap: "sm" })}>
    {detailTitle(model)}
    {detailSummary(model)}
    {textDetailSection(
        model.t("message"),
        model.ids.detailMessage,
        model.t("copyMessage"),
        model.t("copyMessage"),
        model.container,
    )}
    {codeDetailSection(
        model.t("metadata"),
        model.ids.detailMeta,
        model.t("copyMetadata"),
        model.t("copyMetadata"),
        {
          codeProps: { [frontendDataAttr("log-detail-meta")]: "" },
          wrapId: model.ids.detailMetaWrap,
        },
        model.container,
    )}
    {codeDetailSection(
        model.t("raw"),
        model.ids.detailRaw,
        model.t("copyRawLog"),
        model.t("copyRawLog"),
        {
          codeProps: { [frontendDataAttr("log-detail-raw")]: "" },
        },
        model.container,
    )}
    </ModalContent>
    </ModalRoot>
  );
}

export { logDetailModal };
