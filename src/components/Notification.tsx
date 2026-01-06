import type { Notification } from "../api/types";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

export default function Notification({
  open,
  onClose,
  message,
  severity,
}: Notification) {
  return (
    <div>
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={onClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={onClose}
          severity={severity}
          variant="filled"
          sx={{ width: "20rem" }}
        >
          {message}
        </Alert>
      </Snackbar>
    </div>
  );
}
