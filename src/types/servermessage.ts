export interface GetDocumentContent {
    type: "get-document"
    content: string,
}


export type ServerMessage = GetDocumentContent;