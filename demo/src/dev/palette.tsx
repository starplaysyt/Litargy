import {Category, Component, Palette, Variant} from "@react-buddy/ide-toolbox";
import {
    AppShell,
    Badge,
    Button,
    CheckBox,
    ColorArea,
    ColorInput,
    ColorInputs,
    ColorPicker,
    ColorSlider,
    ComboBox,
    DateCalendar,
    DateInput,
    DateTimeInput,
    Divider,
    FloatingList,
    FormatInput,
    Grid,
    HeaderLabel,
    HotkeyBindingsProvider,
    HotkeyScope,
    Icon,
    InputLabel,
    KeyListener,
    LayoutProvider,
    MinimalLayout,
    Modal,
    ModalBody,
    ModalFooter,
    ModalHeader,
    NavigationProvider,
    NavigationRoutes,
    NavItem,
    NumberInput,
    ObjectTable,
    ObjectTableBody,
    ObjectTableFooter,
    ObjectTableHeader,
    PageContainer,
    PaginatedTable,
    Panel,
    Paragraph,
    ScrollableContainer,
    SearchableTable,
    Section,
    SegmentedControl,
    Sidebar,
    SidebarLayout,
    SidebarToggle,
    SimpleListTable,
    SplitHandle,
    SplitPane,
    SplitPanel,
    Stack,
    StagedModal,
    TextArea,
    TextInput,
    TimeInput,
    TimeSelector,
    ToggleBox,
    ToolBar,
    ToolBarGroup,
    ToolBarSeparator,
    ToolBarSpacer,
    TopBar,
    TopNavLayout
} from "litargy";
import {StringComboBox} from "../../../litargy/src/components/ComboBox/StringComboBox";
import {OptionComboBox} from "../../../litargy/src/components/ComboBox/OptionComboBox";
import {ObjectTableCell} from "../../../litargy/src/components/ObjectTable/ObjectTableCell";
import {ObjectTableCellEditor} from "../../../litargy/src/components/ObjectTable/ObjectTableCellEditor";
import {TableInput} from "../../../litargy/src/components/ObjectTable/TableInput";
import {StagedModalCards} from "../../../litargy/src/components/StagedModal/StagedModalCards";
import {Modal as SourceModal} from "../../../litargy/src/components/Modal/Modal";
import {
    columns,
    fetchIdentifiedOptions,
    fetchOptions,
    hsva,
    noop,
    options,
    PreviewColorArea,
    PreviewColorInputs,
    PreviewColorSlider,
    PreviewInputRefs,
    PreviewSourceTable,
    PreviewTable,
    PreviewTableData,
    rows,
    selectOptions
} from "./fixtures";
import {BadgesPage} from "../pages/BadgesPage";
import {ButtonsPage} from "../pages/ButtonsPage";
import {ColorsPage} from "../pages/ColorsPage";
import {ComboBoxPage} from "../pages/ComboBoxPage";
import {ContainersPage} from "../pages/ContainersPage";
import {DateTimePage} from "../pages/DateTimePage";
import {HotkeysPage} from "../pages/HotkeysPage";
import {InputsPage} from "../pages/InputsPage";
import {LayoutsPage} from "../pages/LayoutsPage";
import {ModalsPage} from "../pages/ModalsPage";
import {AdminDemoPage, NavigationPage, NavigationSubPage} from "../pages/NavigationPage";
import {SegmentedControlPage} from "../pages/SegmentedControlPage";
import {SelectionControlsPage} from "../pages/SelectionControlsPage";
import {SplitPanelPage} from "../pages/SplitPanelPage";
import {TablesPage} from "../pages/TablesPage";
import {TokensPage} from "../pages/TokensPage";
import {ToolBarPage} from "../pages/ToolBarPage";
import {TypographyPage} from "../pages/TypographyPage";
import {WorkspacePage} from "../pages/WorkspacePage";
import {App} from "../App";

export const PaletteTree = () => (
    <Palette>
        <Category name="Actions and feedback">
            <Component name="Badge"><Variant><Badge text="Active" icon="check" variant="success"/></Variant></Component>
            <Component name="Button"><Variant><Button text="Continue" kind="primary"
                                                      variant="primary"/></Variant></Component>
            <Component name="Icon"><Variant><Icon icon="check" size="3" variant="success"/></Variant></Component>
            <Component name="Divider"><Variant><Divider label="Section"/></Variant></Component>
            <Component name="KeyListener"><Variant><KeyListener placeholder="Press a shortcut"/></Variant></Component>
        </Category>
        <Category name="Inputs and selection">
            <Component name="CheckBox"><Variant><CheckBox label="Enable notifications"
                                                          defaultChecked/></Variant></Component>
            <Component name="ToggleBox"><Variant><ToggleBox label="Enable feature"
                                                            defaultChecked/></Variant></Component>
            <Component name="TextInput"><Variant><TextInput placeholder="Your name"
                                                            defaultValue="Ada"/></Variant></Component>
            <Component name="TextArea"><Variant><TextArea placeholder="Write a message"/></Variant></Component>
            <Component name="NumberInput"><Variant><NumberInput defaultValue={42} min={0}
                                                                max={100}/></Variant></Component>
            <Component name="FormatInput"><Variant><FormatInput pattern={/^[^@]+@[^@]+$/}
                                                                placeholder="Email"/></Variant></Component>
            <Component name="InputLabel"><Variant><InputLabel label="Name" tag="required"><TextInput
                placeholder="Enter a name"/></InputLabel></Variant></Component>
            <Component name="ComboBox"><Variant><ComboBox onGetData={fetchOptions}
                                                          placeholder="Choose a region"/></Variant></Component>
            <Component name="FloatingList"><Variant><FloatingList stage="success" values={options}
                                                                  initialSelected="North"/></Variant></Component>
            <Component name="SegmentedControl"><Variant><SegmentedControl options={selectOptions}
                                                                          defaultValue="one"/></Variant></Component>
            <Component name="ColorInput"><Variant><ColorInput defaultValue="#facc14"/></Variant></Component>
            <Component name="ColorPicker"><Variant><ColorPicker defaultValue="#facc14"/></Variant></Component>
            <Component name="ColorArea"><Variant><ColorArea hue={45} saturation={70} value={90}
                                                            onChange={noop}/></Variant><Variant
                name="Interactive"><PreviewColorArea/></Variant></Component>
            <Component name="ColorInputs"><Variant><ColorInputs format="rgb" hsva={hsva}
                                                                onChange={noop}/></Variant><Variant
                name="Interactive"><PreviewColorInputs/></Variant></Component>
            <Component name="ColorSlider"><Variant><ColorSlider channel="hue" value={45} max={360}
                                                                onChange={noop}/></Variant><Variant
                name="Interactive"><PreviewColorSlider/></Variant></Component>
            <Component name="DateCalendar"><Variant><DateCalendar value="2026-12-14"/></Variant></Component>
            <Component name="DateInput"><Variant><DateInput defaultValue="2026-12-14"/></Variant></Component>
            <Component name="DateTimeInput"><Variant><DateTimeInput
                defaultValue="2026-12-14T12:30"/></Variant></Component>
            <Component name="TimeInput"><Variant><TimeInput defaultValue="12:30"/></Variant></Component>
            <Component name="TimeSelector"><Variant><TimeSelector value="12:30"/></Variant></Component>
        </Category>
        <Category name="Layout and typography">
            <Component name="Grid"><Variant><Grid columns={2}
                                                  gap="2"><Panel>First</Panel><Panel>Second</Panel></Grid></Variant></Component>
            <Component name="Stack"><Variant><Stack gap="2"><Badge text="First"/><Badge
                text="Second"/></Stack></Variant></Component>
            <Component name="Panel"><Variant><Panel padding="4" radius="2" bordered><Paragraph>Panel content</Paragraph></Panel></Variant></Component>
            <Component name="Section"><Variant><Section title="Section" description="An example section"><Paragraph>Section
                content</Paragraph></Section></Variant></Component>
            <Component name="PageContainer"><Variant><PageContainer><Paragraph>Page content</Paragraph></PageContainer></Variant></Component>
            <Component name="ScrollableContainer"><Variant>
                <div style={{height: "16rem"}}><ScrollableContainer><Paragraph>Scrollable
                    content</Paragraph></ScrollableContainer></div>
            </Variant></Component>
            <Component name="HeaderLabel"><Variant><HeaderLabel size="lg"
                                                                bold>Heading</HeaderLabel></Variant></Component>
            <Component name="Paragraph"><Variant><Paragraph>Readable text in the Litargy design
                system.</Paragraph></Variant></Component>
            <Component name="SplitPanel"><Variant>
                <div style={{width: "40rem", height: "18rem"}}><SplitPanel><SplitPane><Panel>Left
                    pane</Panel></SplitPane><SplitPane><Panel>Right pane</Panel></SplitPane></SplitPanel></div>
            </Variant></Component>
            <Component name="SplitPane"><Variant><SplitPanel><SplitPane><Paragraph>First
                pane</Paragraph></SplitPane><SplitPane><Paragraph>Second
                pane</Paragraph></SplitPane></SplitPanel></Variant></Component>
            <Component name="SplitHandle"><Variant>
                <div style={{height: "16rem", display: "flex"}}><SplitHandle orientation="horizontal" valueNow={50}
                                                                             onDragStart={noop} onDragMove={noop}
                                                                             onDragEnd={noop} onReset={noop}
                                                                             onStep={noop}/></div>
            </Variant></Component>
        </Category>
        <Category name="Navigation and shells">
            <Component name="AppShell"><Variant><AppShell scrollMode="page" pageTransition="none"
                                                          header={<TopBar title="Workspace"/>}><Paragraph>Workspace
                content</Paragraph></AppShell></Variant></Component>
            <Component name="MinimalLayout"><Variant><MinimalLayout scrollMode="page" pageTransition="none"><Paragraph>Page
                content</Paragraph></MinimalLayout></Variant></Component>
            <Component name="SidebarLayout"><Variant><SidebarLayout scrollMode="page" pageTransition="none"
                                                                    title="Workspace" sidebarItems={[{
                label: "Home",
                icon: "menu"
            }]}><Paragraph>Page content</Paragraph></SidebarLayout></Variant></Component>
            <Component name="TopNavLayout"><Variant><TopNavLayout scrollMode="page" pageTransition="none"
                                                                  title="Workspace"><Paragraph>Page content</Paragraph></TopNavLayout></Variant></Component>
            <Component name="NavItem"><Variant><NavItem label="Dashboard" icon="menu" active
                                                        orientation="vertical"/></Variant></Component>
            <Component name="Sidebar"><Variant><Sidebar header="Navigation"
                                                        items={[{label: "Dashboard", icon: "menu"}, {
                                                            label: "Alerts",
                                                            icon: "warning"
                                                        }]}/></Variant></Component>
            <Component name="SidebarToggle"><Variant><SidebarToggle isOpen={false}
                                                                    onToggle={noop}/></Variant></Component>
            <Component name="TopBar"><Variant><TopBar title="Workspace" items={[{label: "Home", icon: "menu"}]}
                                                      sticky={false}/></Variant></Component>
        </Category>
        <Category name="Toolbars">
            <Component name="ToolBar"><Variant><ToolBar><Button text="Save"/><Button text="Cancel"/></ToolBar></Variant></Component>
            <Component name="ToolBarGroup"><Variant><ToolBar><ToolBarGroup label="Actions"><Button text="Save"/><Button
                text="Edit"/></ToolBarGroup></ToolBar></Variant></Component>
            <Component name="ToolBarSeparator"><Variant><ToolBar><Button text="Save"/><ToolBarSeparator/><Button
                text="Edit"/></ToolBar></Variant></Component>
            <Component name="ToolBarSpacer"><Variant><ToolBar fullWidth><Button text="Back"/><ToolBarSpacer/><Button
                text="Next"/></ToolBar></Variant></Component>
        </Category>
        <Category name="Modals and hotkeys">
            <Component name="Modal"><Variant><Modal defaultOpen><ModalHeader title="Example"/><ModalBody><TextInput
                placeholder="Name"/></ModalBody><ModalFooter><Button
                text="Continue"/></ModalFooter></Modal></Variant></Component>
            <Component name="ModalHeader"><Variant><Modal defaultOpen><ModalHeader title="Example"
                                                                                   subtitle="Header preview"
                                                                                   icon="info"/><ModalBody>Modal
                content</ModalBody></Modal></Variant></Component>
            <Component name="ModalBody"><Variant><Modal defaultOpen><ModalHeader
                title="Body preview"/><ModalBody><Paragraph>Modal
                content</Paragraph></ModalBody></Modal></Variant></Component>
            <Component name="ModalFooter"><Variant><Modal defaultOpen><ModalHeader title="Footer preview"/><ModalBody>Modal
                content</ModalBody><ModalFooter><Button text="Continue"/></ModalFooter></Modal></Variant></Component>
            <Component name="StagedModal"><Variant><StagedModal defaultOpen stages={[{
                id: "one",
                title: "First stage",
                content: <TextInput placeholder="Name"/>
            }, {id: "two", title: "Review", content: <Paragraph>Ready to finish</Paragraph>}]}/></Variant></Component>
            <Component name="HotkeyScope"><Variant><HotkeyScope><Button
                text="Focus this scope"/></HotkeyScope></Variant></Component>
            <Component name="HotkeyBindingsProvider"><Variant><HotkeyBindingsProvider
                initialBindings={{save: "Ctrl+S"}}><HotkeyScope><Button
                text="Focus this scope"/></HotkeyScope></HotkeyBindingsProvider></Variant></Component>
            <Component name="LayoutProvider"><Variant><LayoutProvider maxAutoSidebarMode="compact"><SidebarLayout
                scrollMode="page" pageTransition="none" sidebarItems={[{label: "Home", icon: "menu"}]}><Paragraph>Layout
                provider</Paragraph></SidebarLayout></LayoutProvider></Variant></Component>
            <Component name="NavigationRoutes"><Variant><NavigationProvider initialNodes={[{
                id: "preview",
                label: "Preview",
                to: "*",
                element: <Paragraph>Navigation route preview</Paragraph>
            }]}><NavigationRoutes/></NavigationProvider></Variant></Component>
            <Component name="NavigationProvider"><Variant><NavigationProvider initialNodes={[]}><Paragraph>Navigation
                provider</Paragraph></NavigationProvider></Variant></Component>
        </Category>
        <Category name="Tables">
            <Component name="ObjectTable"><Variant><PreviewTableData>{(provider) => <ObjectTable dataProvider={provider}
                                                                                                 columns={columns}><ObjectTableHeader
                title="People"/><ObjectTableBody/><ObjectTableFooter/></ObjectTable>}</PreviewTableData></Variant></Component>
            <Component name="ObjectTableHeader"><Variant><PreviewTable><ObjectTableHeader title="People"
                                                                                          variant="search"/><ObjectTableBody/></PreviewTable></Variant></Component>
            <Component
                name="ObjectTableBody"><Variant><PreviewTable><ObjectTableBody/></PreviewTable></Variant></Component>
            <Component
                name="ObjectTableFooter"><Variant><PreviewTable><ObjectTableBody/><ObjectTableFooter/></PreviewTable></Variant></Component>
            <Component name="PaginatedTable"><Variant><PreviewTableData>{(provider) => <PaginatedTable
                dataProvider={provider} columns={columns} title="People"/>}</PreviewTableData></Variant></Component>
            <Component name="SearchableTable"><Variant><PreviewTableData>{(provider) => <SearchableTable
                dataProvider={provider} columns={columns} title="People"/>}</PreviewTableData></Variant></Component>
            <Component name="SimpleListTable"><Variant><PreviewTableData>{(provider) => <SimpleListTable
                dataProvider={provider} columns={columns} title="People"/>}</PreviewTableData></Variant></Component>
        </Category>
        <Category name="Internal components">
            <Component name="StringComboBox"><Variant><StringComboBox onGetData={fetchOptions}
                                                                      placeholder="Choose a region"/></Variant></Component>
            <Component name="OptionComboBox"><Variant><OptionComboBox optionsMode="objects"
                                                                      onGetData={fetchIdentifiedOptions}
                                                                      placeholder="Choose a region"/></Variant></Component>
            <Component name="ObjectTableCell"><Variant><PreviewSourceTable><ObjectTableCell record={rows[0]} column={{
                key: "name",
                caption: "Name",
                isInput: true,
                editor: {type: "text"}
            }}/></PreviewSourceTable></Variant></Component>
            <Component name="ObjectTableCellEditor"><Variant><ObjectTableCellEditor record={rows[0]} column={{
                key: "name",
                caption: "Name",
                isInput: true,
                editor: {type: "text"}
            }} initial="Ada" disabled={false} onComplete={noop} onCancel={noop} onError={noop} onOptionsLoaded={noop}/></Variant></Component>
            <Component name="TableInput"><Variant><PreviewInputRefs>{(anchor, input, value, setValue) => <TableInput
                anchorRef={anchor} inputRef={input} value={value} label="Name" onChange={setValue} onBlur={noop}
                onKeyDown={noop}/>}</PreviewInputRefs></Variant></Component>
            <Component name="StagedModalCards"><Variant><SourceModal defaultOpen><StagedModalCards
                stages={[{id: "first", title: "First stage", content: <TextInput placeholder="Name"/>}]} index={0}
                visited={new Set([0])} pending={false} rejected={false} canClose backText="Back" nextText="Next"
                finishText="Finish" onBack={noop} onNext={noop}
                onTransitionEnd={noop}/></SourceModal></Variant></Component>
        </Category>
        <Category name="Demo pages">
            <Component name="BadgesPage"><Variant><BadgesPage/></Variant></Component>
            <Component name="ButtonsPage"><Variant><ButtonsPage/></Variant></Component>
            <Component name="ColorsPage"><Variant><ColorsPage/></Variant></Component>
            <Component name="ComboBoxPage"><Variant><ComboBoxPage/></Variant></Component>
            <Component name="ContainersPage"><Variant><ContainersPage/></Variant></Component>
            <Component name="DateTimePage"><Variant><DateTimePage/></Variant></Component>
            <Component name="HotkeysPage"><Variant><HotkeysPage/></Variant></Component>
            <Component name="InputsPage"><Variant><InputsPage/></Variant></Component>
            <Component name="LayoutsPage"><Variant><LayoutsPage/></Variant></Component>
            <Component name="ModalsPage"><Variant><ModalsPage/></Variant></Component>
            <Component name="NavigationPage"><Variant><NavigationPage/></Variant></Component>
            <Component name="AdminDemoPage"><Variant><AdminDemoPage/></Variant></Component>
            <Component name="SegmentedControlPage"><Variant><SegmentedControlPage/></Variant></Component>
            <Component name="SelectionControlsPage"><Variant><SelectionControlsPage/></Variant></Component>
            <Component name="SplitPanelPage"><Variant><SplitPanelPage/></Variant></Component>
            <Component name="TablesPage"><Variant><TablesPage/></Variant></Component>
            <Component name="TokensPage"><Variant><TokensPage/></Variant></Component>
            <Component name="ToolBarPage"><Variant><ToolBarPage/></Variant></Component>
            <Component name="TypographyPage"><Variant><TypographyPage/></Variant></Component>
            <Component name="WorkspacePage"><Variant><WorkspacePage/></Variant></Component>
            <Component name="NavigationSubPage"><Variant><NavigationSubPage mode="details"/></Variant></Component>
            <Component name="App"><Variant><App/></Variant></Component>
        </Category>
    </Palette>
);
