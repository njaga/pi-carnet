export type PushConfig={origin:string;dir:string;publicKey:string;privateKey:string;subject:string};
export function reminderConfig():PushConfig|null;
export function enroll(config:PushConfig,body:unknown):string;
export function revise(config:PushConfig,body:unknown):void;
export function cancel(config:PushConfig,token:unknown):void;
