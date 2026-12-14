/** Flexible spacer pushing subsequent ToolBar groups to the opposite end of the bar. */
export const ToolBarSpacer = () => {
  return <div aria-hidden="true" style={{ flex: 1, minWidth: 0, minHeight: 0 }} />;
};
