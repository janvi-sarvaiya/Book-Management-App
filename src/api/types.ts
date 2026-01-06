export interface Book {
  id?: string;
  title: string;
  author: string;
  publishYear: string;
  price: number;
}

export interface BookId extends Book {
  id: string;
}

export interface Notification {
  open: boolean;
  onClose: () => void;
  message: string;
  severity: "success" | "error" | "warning";
}

