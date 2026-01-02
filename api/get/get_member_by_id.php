<?php
require "../auth_check.php";

require "../config.php";

// Check ID
if (!isset($_GET["id"])) {
    echo json_encode(["success" => false, "message" => "Missing ID"]);
    exit;
}

$id = intval($_GET["id"]);

// Query military table
$sql = "SELECT 
            id,
            Rank_at_the_end_of_service,
            wire
        FROM military 
        WHERE id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 0) {
    echo json_encode(["success" => false, "message" => "Record not found"]);
    exit;
}

$row = $result->fetch_assoc();

echo json_encode([
    "success" => true,
    "data" => $row
]);

$stmt->close();
$conn->close();
?>
