import {ComponentPreview, Previews} from "@react-buddy/ide-toolbox";
import {PaletteTree} from "./palette";
import {
    AppShell,
    Badge,
    Button,
    CheckBox,
    ColorInput,
    ColorPicker,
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
    noop,
    options,
    PreviewColorArea,
    PreviewColorInputs,
    PreviewColorSlider,
    PreviewInputRefs,
    previewNavigationNodes,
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

const ComponentPreviews = () => (
    <LayoutProvider><NavigationProvider initialNodes={previewNavigationNodes}><HotkeyBindingsProvider>
        <Previews palette={<PaletteTree/>}>
            <ComponentPreview path="/Badge"><Badge text="Active" icon="check" variant="success"/></ComponentPreview>
            <ComponentPreview path="/Button"><Button text="Continue" kind="primary"
                                                     variant="primary"/></ComponentPreview>
            <ComponentPreview path="/Icon"><Icon icon="check" size="3" variant="success"/></ComponentPreview>
            <ComponentPreview path="/Divider"><Divider label="Section"/></ComponentPreview>
            <ComponentPreview path="/KeyListener"><KeyListener placeholder="Press a shortcut"/></ComponentPreview>
            <ComponentPreview path="/CheckBox"><CheckBox label="Enable notifications"
                                                         defaultChecked/></ComponentPreview>
            <ComponentPreview path="/ToggleBox"><ToggleBox label="Enable feature" defaultChecked/></ComponentPreview>
            <ComponentPreview path="/TextInput"><TextInput placeholder="Your name"
                                                           defaultValue="Ada"/></ComponentPreview>
            <ComponentPreview path="/TextArea"><TextArea placeholder="Write a message"/></ComponentPreview>
            <ComponentPreview path="/NumberInput"><NumberInput defaultValue={42} min={0} max={100}/></ComponentPreview>
            <ComponentPreview path="/FormatInput"><FormatInput pattern={/^[^@]+@[^@]+$/}
                                                               placeholder="Email"/></ComponentPreview>
            <ComponentPreview path="/InputLabel"><InputLabel label="Name" tag="required"><TextInput
                placeholder="Enter a name"/></InputLabel></ComponentPreview>
            <ComponentPreview path="/ComboBox"><ComboBox onGetData={fetchOptions}
                                                         placeholder="Choose a region"/></ComponentPreview>
            <ComponentPreview path="/FloatingList"><FloatingList stage="success" values={options}
                                                                 initialSelected="North"/></ComponentPreview>
            <ComponentPreview path="/SegmentedControl"><SegmentedControl options={selectOptions}
                                                                         defaultValue="one"/></ComponentPreview>
            <ComponentPreview path="/ColorInput"><ColorInput defaultValue="#facc14"/></ComponentPreview>
            <ComponentPreview path="/ColorPicker"><ColorPicker defaultValue="#facc14"/></ComponentPreview>
            <ComponentPreview path="/ColorArea"><PreviewColorArea/></ComponentPreview>
            <ComponentPreview path="/ColorInputs"><PreviewColorInputs/></ComponentPreview>
            <ComponentPreview path="/ColorSlider"><PreviewColorSlider/></ComponentPreview>
            <ComponentPreview path="/DateCalendar"><DateCalendar value="2026-12-14"/></ComponentPreview>
            <ComponentPreview path="/DateInput"><DateInput defaultValue="2026-12-14"/></ComponentPreview>
            <ComponentPreview path="/DateTimeInput"><DateTimeInput defaultValue="2026-12-14T12:30"/></ComponentPreview>
            <ComponentPreview path="/TimeInput"><TimeInput defaultValue="12:30"/></ComponentPreview>
            <ComponentPreview path="/TimeSelector"><TimeSelector value="12:30"/></ComponentPreview>
            <ComponentPreview path="/Grid"><Grid columns={2}
                                                 gap="2"><Panel>First</Panel><Panel>Second</Panel></Grid></ComponentPreview>
            <ComponentPreview path="/Stack"><Stack gap="2"><Badge text="First"/><Badge
                text="Second"/></Stack></ComponentPreview>
            <ComponentPreview path="/Panel"><Panel padding="4" radius="2" bordered><Paragraph>Panel content</Paragraph></Panel></ComponentPreview>
            <ComponentPreview path="/Section"><Section title="Section" description="An example section"><Paragraph>Section
                content</Paragraph></Section></ComponentPreview>
            <ComponentPreview path="/PageContainer"><PageContainer><Paragraph>Page
                content</Paragraph></PageContainer></ComponentPreview>
            <ComponentPreview path="/ScrollableContainer">
                <div style={{height: "16rem"}}><ScrollableContainer><Paragraph>Scrollable
                    content</Paragraph></ScrollableContainer></div>
            </ComponentPreview>
            <ComponentPreview path="/HeaderLabel"><HeaderLabel size="lg" bold>Heading</HeaderLabel></ComponentPreview>
            <ComponentPreview path="/Paragraph"><Paragraph>Readable text in the Litargy design
                system.</Paragraph></ComponentPreview>
            <ComponentPreview path="/SplitPanel">
                <div style={{width: "40rem", height: "18rem"}}><SplitPanel><SplitPane><Panel>Left
                    pane</Panel></SplitPane><SplitPane><Panel>Right pane</Panel></SplitPane></SplitPanel></div>
            </ComponentPreview>
            <ComponentPreview path="/SplitPane"><SplitPanel><SplitPane><Paragraph>First
                pane</Paragraph></SplitPane><SplitPane><Paragraph>Second
                pane</Paragraph></SplitPane></SplitPanel></ComponentPreview>
            <ComponentPreview path="/SplitHandle">
                <div style={{height: "16rem", display: "flex"}}><SplitHandle orientation="horizontal" valueNow={50}
                                                                             onDragStart={noop} onDragMove={noop}
                                                                             onDragEnd={noop} onReset={noop}
                                                                             onStep={noop}/></div>
            </ComponentPreview>
            <ComponentPreview path="/AppShell"><AppShell scrollMode="page" pageTransition="none"
                                                         header={<TopBar title="Workspace"/>}><Paragraph>Workspace
                content</Paragraph></AppShell></ComponentPreview>
            <ComponentPreview path="/MinimalLayout"><MinimalLayout scrollMode="page" pageTransition="none"><Paragraph>Page
                content</Paragraph></MinimalLayout></ComponentPreview>
            <ComponentPreview path="/SidebarLayout"><SidebarLayout scrollMode="page" pageTransition="none"
                                                                   title="Workspace" sidebarItems={[{
                label: "Home",
                icon: "menu"
            }]}><Paragraph>Page content</Paragraph></SidebarLayout></ComponentPreview>
            <ComponentPreview path="/TopNavLayout"><TopNavLayout scrollMode="page" pageTransition="none"
                                                                 title="Workspace"><Paragraph>Page
                content</Paragraph></TopNavLayout></ComponentPreview>
            <ComponentPreview path="/NavItem"><NavItem label="Dashboard" icon="menu" active
                                                       orientation="vertical"/></ComponentPreview>
            <ComponentPreview path="/Sidebar"><Sidebar header="Navigation" items={[{label: "Dashboard", icon: "menu"}, {
                label: "Alerts",
                icon: "warning"
            }]}/></ComponentPreview>
            <ComponentPreview path="/SidebarToggle"><SidebarToggle isOpen={false} onToggle={noop}/></ComponentPreview>
            <ComponentPreview path="/TopBar"><TopBar title="Workspace" items={[{label: "Home", icon: "menu"}]}
                                                     sticky={false}/></ComponentPreview>
            <ComponentPreview path="/ToolBar"><ToolBar><Button text="Save"/><Button
                text="Cancel"/></ToolBar></ComponentPreview>
            <ComponentPreview path="/ToolBarGroup"><ToolBar><ToolBarGroup label="Actions"><Button text="Save"/><Button
                text="Edit"/></ToolBarGroup></ToolBar></ComponentPreview>
            <ComponentPreview path="/ToolBarSeparator"><ToolBar><Button text="Save"/><ToolBarSeparator/><Button
                text="Edit"/></ToolBar></ComponentPreview>
            <ComponentPreview path="/ToolBarSpacer"><ToolBar fullWidth><Button text="Back"/><ToolBarSpacer/><Button
                text="Next"/></ToolBar></ComponentPreview>
            <ComponentPreview path="/Modal"><Modal defaultOpen><ModalHeader title="Example"/><ModalBody><TextInput
                placeholder="Name"/></ModalBody><ModalFooter><Button
                text="Continue"/></ModalFooter></Modal></ComponentPreview>
            <ComponentPreview path="/ModalHeader"><Modal defaultOpen><ModalHeader title="Example"
                                                                                  subtitle="Header preview"
                                                                                  icon="info"/><ModalBody>Modal
                content</ModalBody></Modal></ComponentPreview>
            <ComponentPreview path="/ModalBody"><Modal defaultOpen><ModalHeader
                title="Body preview"/><ModalBody><Paragraph>Modal
                content</Paragraph></ModalBody></Modal></ComponentPreview>
            <ComponentPreview path="/ModalFooter"><Modal defaultOpen><ModalHeader title="Footer preview"/><ModalBody>Modal
                content</ModalBody><ModalFooter><Button text="Continue"/></ModalFooter></Modal></ComponentPreview>
            <ComponentPreview path="/StagedModal"><StagedModal defaultOpen stages={[{
                id: "one",
                title: "First stage",
                content: <TextInput placeholder="Name"/>
            }, {id: "two", title: "Review", content: <Paragraph>Ready to finish</Paragraph>}]}/></ComponentPreview>
            <ComponentPreview path="/HotkeyScope"><HotkeyScope><Button
                text="Focus this scope"/></HotkeyScope></ComponentPreview>
            <ComponentPreview path="/HotkeyBindingsProvider"><HotkeyBindingsProvider initialBindings={{save: "Ctrl+S"}}><HotkeyScope><Button
                text="Focus this scope"/></HotkeyScope></HotkeyBindingsProvider></ComponentPreview>
            <ComponentPreview path="/LayoutProvider"><LayoutProvider maxAutoSidebarMode="compact"><SidebarLayout
                scrollMode="page" pageTransition="none" sidebarItems={[{label: "Home", icon: "menu"}]}><Paragraph>Layout
                provider</Paragraph></SidebarLayout></LayoutProvider></ComponentPreview>
            <ComponentPreview path="/NavigationRoutes"><NavigationProvider initialNodes={[{
                id: "preview",
                label: "Preview",
                to: "*",
                element: <Paragraph>Navigation route preview</Paragraph>
            }]}><NavigationRoutes/></NavigationProvider></ComponentPreview>
            <ComponentPreview path="/NavigationProvider"><NavigationProvider initialNodes={[]}><Paragraph>Navigation
                provider</Paragraph></NavigationProvider></ComponentPreview>
            <ComponentPreview path="/ObjectTable"><PreviewTable><ObjectTableHeader
                title="People"/><ObjectTableBody/><ObjectTableFooter/></PreviewTable></ComponentPreview>
            <ComponentPreview path="/ObjectTableHeader"><PreviewTable><ObjectTableHeader title="People"
                                                                                         variant="search"/><ObjectTableBody/></PreviewTable></ComponentPreview>
            <ComponentPreview path="/ObjectTableBody"><PreviewTable><ObjectTableBody/></PreviewTable></ComponentPreview>
            <ComponentPreview
                path="/ObjectTableFooter"><PreviewTable><ObjectTableBody/><ObjectTableFooter/></PreviewTable></ComponentPreview>
            <ComponentPreview path="/PaginatedTable"><PreviewTableData>{(provider) => <PaginatedTable
                dataProvider={provider} columns={columns} title="People"/>}</PreviewTableData></ComponentPreview>
            <ComponentPreview path="/SearchableTable"><PreviewTableData>{(provider) => <SearchableTable
                dataProvider={provider} columns={columns} title="People"/>}</PreviewTableData></ComponentPreview>
            <ComponentPreview path="/SimpleListTable"><PreviewTableData>{(provider) => <SimpleListTable
                dataProvider={provider} columns={columns} title="People"/>}</PreviewTableData></ComponentPreview>
            <ComponentPreview path="/StringComboBox"><StringComboBox onGetData={fetchOptions}
                                                                     placeholder="Choose a region"/></ComponentPreview>
            <ComponentPreview path="/OptionComboBox"><OptionComboBox optionsMode="objects"
                                                                     onGetData={fetchIdentifiedOptions}
                                                                     placeholder="Choose a region"/></ComponentPreview>
            <ComponentPreview path="/ObjectTableCell"><PreviewSourceTable><ObjectTableCell record={rows[0]} column={{
                key: "name",
                caption: "Name",
                isInput: true,
                editor: {type: "text"}
            }}/></PreviewSourceTable></ComponentPreview>
            <ComponentPreview path="/ObjectTableCellEditor"><ObjectTableCellEditor record={rows[0]} column={{
                key: "name",
                caption: "Name",
                isInput: true,
                editor: {type: "text"}
            }} initial="Ada" disabled={false} onComplete={noop} onCancel={noop} onError={noop} onOptionsLoaded={noop}/></ComponentPreview>
            <ComponentPreview path="/TableInput"><PreviewInputRefs>{(anchor, input, value, setValue) => <TableInput
                anchorRef={anchor} inputRef={input} value={value} label="Name" onChange={setValue} onBlur={noop}
                onKeyDown={noop}/>}</PreviewInputRefs></ComponentPreview>
            <ComponentPreview path="/StagedModalCards"><SourceModal defaultOpen><StagedModalCards
                stages={[{id: "first", title: "First stage", content: <TextInput placeholder="Name"/>}]} index={0}
                visited={new Set([0])} pending={false} rejected={false} canClose backText="Back" nextText="Next"
                finishText="Finish" onBack={noop} onNext={noop}
                onTransitionEnd={noop}/></SourceModal></ComponentPreview>
            <ComponentPreview path="/BadgesPage"><BadgesPage/></ComponentPreview>
            <ComponentPreview path="/ButtonsPage"><ButtonsPage/></ComponentPreview>
            <ComponentPreview path="/ColorsPage"><ColorsPage/></ComponentPreview>
            <ComponentPreview path="/ComboBoxPage"><ComboBoxPage/></ComponentPreview>
            <ComponentPreview path="/ContainersPage"><ContainersPage/></ComponentPreview>
            <ComponentPreview path="/DateTimePage"><DateTimePage/></ComponentPreview>
            <ComponentPreview path="/HotkeysPage"><HotkeysPage/></ComponentPreview>
            <ComponentPreview path="/InputsPage"><InputsPage/></ComponentPreview>
            <ComponentPreview path="/LayoutsPage"><LayoutsPage/></ComponentPreview>
            <ComponentPreview path="/ModalsPage"><ModalsPage/></ComponentPreview>
            <ComponentPreview path="/NavigationPage"><NavigationPage/></ComponentPreview>
            <ComponentPreview path="/AdminDemoPage"><AdminDemoPage/></ComponentPreview>
            <ComponentPreview path="/SegmentedControlPage"><SegmentedControlPage/></ComponentPreview>
            <ComponentPreview path="/SelectionControlsPage"><SelectionControlsPage/></ComponentPreview>
            <ComponentPreview path="/SplitPanelPage"><SplitPanelPage/></ComponentPreview>
            <ComponentPreview path="/TablesPage"><TablesPage/></ComponentPreview>
            <ComponentPreview path="/TokensPage"><TokensPage/></ComponentPreview>
            <ComponentPreview path="/ToolBarPage"><ToolBarPage/></ComponentPreview>
            <ComponentPreview path="/TypographyPage"><TypographyPage/></ComponentPreview>
            <ComponentPreview path="/WorkspacePage"><WorkspacePage/></ComponentPreview>
            <ComponentPreview path="/NavigationSubPage"><NavigationSubPage mode="details"/></ComponentPreview>
            <ComponentPreview path="/App"><App/></ComponentPreview>
        </Previews>
    </HotkeyBindingsProvider></NavigationProvider></LayoutProvider>
);

export default ComponentPreviews;
