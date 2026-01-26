import { Position } from "./nodes.ts";

export interface Input { //<in1 component_id="5" />
    id: number; //written in the element name "in1", "in2", etc.
    component_id: number;
    node_index?: number;
}

export interface Value { //<name text="some name" value="some value" />
    name: string;
    text: string;
    value: string;
}

export interface Object {
    id: number;
    position: Position;
    inputs: Input[];
    values: Value[];
    properties: {[key: string]: string};
}

export interface ObjectContainer {
    type: number;
    object: Object;
}

export interface Components {
    [key: number]: ObjectContainer;
}
