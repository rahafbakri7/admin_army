<?php 
require "../auth_check.php";
require "../config.php";



$sql = "SELECT id, Specialty FROM specialty WHERE isdeleted = 0 ORDER BY id DESC";
$result = $conn->query($sql);

$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);
?>
