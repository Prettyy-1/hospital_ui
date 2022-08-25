<template>
  <div class="app-container">
     <el-card>
      <el-row :align="16">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="手术名称" prop="operationName">
        <el-input
          v-model="queryParams.operationName"
          placeholder="请输入手术名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
      </el-row>
    </el-card><br>
     <el-card>
      <el-row :align="16">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['reghos-serv:operation:add']"
        >新增</el-button>
      </el-col>
    
     
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['reghos-serv:operation:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="operationList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="手术项目id" align="center" prop="operationId" v-if="true" width="100"/>
      <el-table-column label="手术名称" align="center" prop="operationName" width="125" />
      <el-table-column label="科室" align="center" prop="depName" width="170"/>
      <el-table-column label="手术费用" align="center" prop="operationPrice" width="200"/>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="210">
        <template slot-scope="scope">
          <el-button
            size="small"
            type="warning"
            plain
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['reghos-serv:operation:edit']"
          >修改</el-button>
          <el-button
            size="small"
            type="danger"
            plain
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['reghos-serv:operation:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>
     <el-col :span="16">
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
     </el-col>
      </el-row>
    </el-card>
    <!-- 添加或修改手术项目对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="手术名称" prop="operationName">
          <el-input v-model="form.operationName" placeholder="请输入手术名称" />
        </el-form-item>
        <el-form-item label="科室" prop="depId">
          <el-select v-model="form.depId" placeholder="选择科室" clearable>
          <el-option
            v-for="dep in depList"
            :key="dep.deptId"
            :label="dep.deptName"
            :value="dep.deptId"
          />
        </el-select>
        </el-form-item>
        <el-form-item label="手术费用" prop="operationPrice">
          <el-input v-model="form.operationPrice" placeholder="请输入手术费用" />
        </el-form-item>
        
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listOperation, getOperation, delOperation, addOperation, updateOperation } from "@/api/reghos-serv/operation";
import { listDept } from "@/api/system/dept";

export default {
  name: "Operation",
  data() {
    return {
      depList: [],
      // 按钮loading
      buttonLoading: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 手术项目表格数据
      operationList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        operationName: undefined,
        depId: undefined,
      },
      // 表单参数
      form: {
         operationName: [
          { required: true, message: "手术名称不能为空", trigger: "blur" }
        ],
        operationPrice: [
          { required: true, message: "手术价格不能为空", trigger: "blur" }
        ]
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
    this.getDepList();
  },
  methods: {
    getDepList() {
      this.loading = true;
      listDept().then(res => {
        this.depList = res.data;
      })
    },
    /** 查询手术项目列表 */
    getList() {
      this.loading = true;
      listOperation(this.queryParams).then(response => {
        this.operationList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        depId: undefined,
        operationId: undefined,
        operationName: undefined,
        depName: undefined,
        operationPrice: undefined,
        softDel: undefined,
        createBy: undefined,
        createTime: undefined,
        updateBy: undefined,
        updateTime: undefined,
        remark: undefined
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.operationId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加手术项目";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const operationId = row.operationId || this.ids
      getOperation(operationId).then(response => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改手术项目";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.operationId != null) {
            updateOperation(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          } else {
            addOperation(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const operationIds = row.operationId || this.ids;
      this.$modal.confirm('是否确认删除手术项目编号为"' + operationIds + '"的数据项？').then(() => {
        this.loading = true;
        return delOperation(operationIds);
      }).then(() => {
        this.loading = false;
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).finally(() => {
        this.loading = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('reghos-serv/operation/export', {
        ...this.queryParams
      }, `operation_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
