<?php 
require "../auth_check.php";
require "../config.php"; 

$result = $conn->query("SELECT * FROM wire WHERE isdeleted = 0 ORDER BY id DESC");
$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}   
echo json_encode($data);
?>