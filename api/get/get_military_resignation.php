<?php 
require "../auth_check.php";
require "../config.php";

$sql = "SELECT * FROM military WHERE status = 2";
$result = $conn->query($sql);

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode(["success" => true, "data" => $data]);
?>
