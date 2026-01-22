import { Components } from "./components";
import { ComponentsBridge } from "./component_bridge";
import { ComponentsStates } from "./components_states";
import { ComponentBridgeStates } from "./component_bridge_states";

export interface Data {
    type: "740638250";
    // <inpusts/>
    // </outputs/>
}

export interface Group {
    components: Components;
    components_bridge: ComponentsBridge;
    components_states: ComponentsStates;
    components_bridge_states: ComponentBridgeStates;
}
