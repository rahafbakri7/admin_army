<?php
require "../auth_check.php";
require "../config.php";

// Read ID from POST
$id = intval($_POST["id"] ?? 0);

if ($id === 0) {
    echo json_encode([
        "success" => false,
        "message" => "Missing or invalid ID"
    ]);
    exit;
}

// Soft delete user
$stmt = $conn->prepare("UPDATE users SET is_deleted = 1 WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode([
        "success" => true,
        "message" => "User deleted successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "User not found or already deleted"
    ]);
}
?>
