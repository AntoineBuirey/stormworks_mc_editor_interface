import { Position } from "./nodes";
import { Input, Value } from "./components";

export interface ComponentState {
    name: string;
    id: number;
    position: Position;
    inputs: Input[];
    values: Value[];
    additionalProperties: { [key: string]: any };
}

export interface ComponentsStates {
    [key: number]: ComponentState;
}
