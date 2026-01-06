import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import type { BookId } from "../api/types";
import BookEditForm from "./BookEditForm";
import { useState } from "react";
import Notification from "./Notification";

//mui components
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

export default function BookList() {
  const queryClient = useQueryClient();
  const [edit, setEdit] = useState<BookId | null>(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "warning",
  });

  const fetchBook = async () => {
    const respose = await api.get("/book");
    return respose.data;
  };

  const deleteBook = async (id: string) => {
    const response = await api.delete(`/book/${id}`);
    return response.data;
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["book"],
    queryFn: fetchBook,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book"] });

      setNotification({
        open: true,
        severity: "success",
        message: "Book Deleted Successfully!",
      });
    },
  });

  if (error) {
    return (
      <div className="text-center text-2xl mt-10 font-bold text-red-500">
        Error: {error.message}
      </div>
    );
  }

  const columns: GridColDef[] = [
    { field: "id", headerName: "ID", width: 100 },
    { field: "title", headerName: "Title", width: 100 },
    { field: "author", headerName: "Author", width: 100 },
    { field: "publishYear", headerName: "Publish Year", width: 150 },
    { field: "price", headerName: "Price", width: 100, type: "number" },
    {
      field: "actions",
      headerName: "Actions",
      width: 170,
      renderCell: (params) => {
        const book = params.row as BookId;
        return (
          <>
            <Button
              variant="contained"
              sx={{ fontWeight: "bold", marginRight: "20px"}}
              onClick={() => deleteMutation.mutate(book.id)}
            >
              <DeleteIcon />
            </Button>
            <Button
              variant="contained"
              sx={{ fontWeight: "bold" }}
              onClick={() => setEdit(book)}
            >
              <EditIcon />
            </Button>
          </>
        );
      },
    },
  ];

  const paginationModel = { page: 0, pageSize: 5 };
  return (
    <>
      <div className="w-full bg-blue-100 rounded-xl text-center p-4 mt-8 border-t-8 border-[#1976d2]">
        <Container maxWidth="md">
          <Typography variant="h5" sx={{ fontWeight: "bold" }}>
            Book List
          </Typography>

          <DataGrid
            rows={data}
            columns={columns}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 15]}
            loading={isLoading}
            checkboxSelection
            disableRowSelectionOnClick
            sx={{
              border: "1px solid gray",
              textAlign: "center",
              margin: "20px",
            }}
          />

          {edit && (
            <BookEditForm
              book={edit}
              onClose={() => setEdit(null)}
              notification={setNotification}
            />
          )}
        </Container>
      </div>
      <Notification
        open={notification.open}
        onClose={() => setNotification({ ...notification, open: false })}
        message={notification.message}
        severity={notification.severity}
      />
    </>
  );
}
