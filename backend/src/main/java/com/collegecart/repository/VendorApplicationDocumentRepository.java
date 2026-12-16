package com.collegecart.repository;

import com.collegecart.entity.VendorApplicationDocument;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VendorApplicationDocumentRepository extends JpaRepository<VendorApplicationDocument, Long> {
    List<VendorApplicationDocument> findAllByRevisionId(Long revisionId);
    Optional<VendorApplicationDocument> findByRevisionIdAndDocumentType(Long revisionId, String documentType);
    @Query("select d.id as id, d.documentType as documentType, d.contentType as contentType "
            + "from VendorApplicationDocument d where d.revisionId = :revisionId")
    List<VendorApplicationDocumentMetadata> findMetadataByRevisionId(@Param("revisionId") Long revisionId);
}
