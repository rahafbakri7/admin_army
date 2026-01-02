<?php
require "../auth_check.php";
require "../config.php";

// Get data
$id   = $_POST["id"] ?? 0;
$rank = $_POST["Rank_at_the_end_of_service"] ?? "";
$wire = $_POST["wire"] ?? "";

// Validate ID
if (!$id || intval($id) <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Missing or invalid ID"
    ]);
    exit;
}

// 🔥 AUTO UPDATE EDIT DATE
$dateofedit = date("Y-m-d H:i:s");

// SQL update (rank + wire + edit date)
$sql = "UPDATE military SET 
            Rank_at_the_end_of_service = ?, 
            wire = ?,
            dateofedit = ?
        WHERE id = ?";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Prepare failed: " . $conn->error
    ]);
    exit;
}

$stmt->bind_param(
    "sssi",
    $rank,
    $wire,
    $dateofedit,
    $id
);

// Execute
if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Rank updated successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
